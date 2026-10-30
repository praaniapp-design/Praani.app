/**
 * Signature gate for razorpay-webhook.
 *
 * Supabase Edge Runtime does not define a global Buffer. These tests remove it
 * before each check so a missing `node:buffer` import fails the way production
 * does (ReferenceError, which Deno.serve turns into a plain 500).
 *
 *   deno test --allow-read --allow-env supabase/functions/_tests/razorpay_webhook_signature_test.ts
 */
import { assert, assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { dirname, fromFileUrl, join } from 'https://deno.land/std@0.224.0/path/mod.ts'

// Dynamic import so `deno test` does not typecheck node:buffer through this file.
const { rejectUnsignedWebhook } = await import(
  new URL('../razorpay-webhook/signature.ts', import.meta.url).href
)

const WEBHOOK_SECRET = 'test-webhook-secret'

async function sign(body: string, secret = WEBHOOK_SECRET): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body))
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('')
}

async function assertInvalidSignature(res: Response | null) {
  assert(res, 'expected a rejection response')
  const text = await res.text()
  assertEquals(res.status, 400)
  assertEquals(res.headers.get('content-type'), 'application/json')
  assertEquals(JSON.parse(text), { error: 'invalid signature' })
  assert(text !== 'Internal Server Error')
}

function withoutGlobalBuffer<T>(fn: () => T): T {
  const saved = globalThis.Buffer
  Reflect.deleteProperty(globalThis, 'Buffer')
  try {
    return fn()
  } finally {
    if (saved === undefined) Reflect.deleteProperty(globalThis, 'Buffer')
    else globalThis.Buffer = saved
  }
}

Deno.test('unqualified Buffer.from throws when Edge Runtime has no global Buffer', () => {
  withoutGlobalBuffer(() => {
    let threw = false
    try {
      new Function('Buffer.from("abc")')()
    } catch (e) {
      threw = e instanceof ReferenceError
    }
    assert(threw)
  })
})

Deno.test('missing signature returns 400 JSON', async () => {
  const res = withoutGlobalBuffer(() => rejectUnsignedWebhook('{"event":"ping"}', '', WEBHOOK_SECRET))
  await assertInvalidSignature(res)
})

Deno.test('empty body and missing signature (unsigned GET) returns 400 JSON', async () => {
  const res = withoutGlobalBuffer(() => rejectUnsignedWebhook('', '', WEBHOOK_SECRET))
  await assertInvalidSignature(res)
})

Deno.test('short invalid signature returns 400 JSON', async () => {
  const res = withoutGlobalBuffer(() => rejectUnsignedWebhook('{}', 'deadbeef', WEBHOOK_SECRET))
  await assertInvalidSignature(res)
})

Deno.test('same-length invalid signature returns 400 JSON', async () => {
  const body = JSON.stringify({ event: 'payment.authorized' })
  const res = withoutGlobalBuffer(() => rejectUnsignedWebhook(body, 'ab'.repeat(32), WEBHOOK_SECRET))
  await assertInvalidSignature(res)
})

Deno.test('signature from the wrong secret returns 400 JSON', async () => {
  const body = JSON.stringify({ event: 'payment.authorized' })
  const signature = await sign(body, 'other-secret')
  const res = withoutGlobalBuffer(() => rejectUnsignedWebhook(body, signature, WEBHOOK_SECRET))
  await assertInvalidSignature(res)
})

Deno.test('valid signature is accepted so the event can be processed', async () => {
  const body = JSON.stringify({
    event: 'payment.captured',
    payload: { payment: { entity: { id: 'pay_test', order_id: 'order_test' } } },
  })
  const signature = await sign(body)
  const res = withoutGlobalBuffer(() => rejectUnsignedWebhook(body, signature, WEBHOOK_SECRET))
  assertEquals(res, null)
})

Deno.test('tampered body is rejected', async () => {
  const body = JSON.stringify({ event: 'payment.authorized' })
  const signature = await sign(body)
  const res = withoutGlobalBuffer(() => rejectUnsignedWebhook(`${body} `, signature, WEBHOOK_SECRET))
  await assertInvalidSignature(res)
})

Deno.test('handler rejects the signature before parsing the event', () => {
  const src = Deno.readTextFileSync(
    join(dirname(fromFileUrl(import.meta.url)), '../razorpay-webhook/index.ts')
  )
  const gate = src.indexOf('rejectUnsignedWebhook(raw, sig, webhookSecret)')
  const parse = src.indexOf('JSON.parse(raw)')
  assert(gate !== -1 && parse !== -1 && gate < parse)
})
