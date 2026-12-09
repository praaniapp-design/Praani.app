/**
 * Payment signature check for verify-razorpay-payment.
 * The Edge Runtime has no global Node Buffer, so these tests delete it first.
 *   deno test supabase/functions/_tests/verify_payment_signature_test.ts
 */
import { assert, assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { hmacSha256Hex, signaturesMatch } from '../_shared/signatureCompare.ts'

// Known vector computed independently with Python hmac (secret "test-key-secret").
const SECRET = 'test-key-secret'
const ORDER = 'order_TEST123'
const PAYMENT = 'pay_TEST456'
const VECTOR = 'a9c243ac59d6778c0664c6cb57aee365e8a1ef7a57d28acedd3bb51a28042735'

function withoutGlobalBuffer<T>(fn: () => T): T {
  const saved = (globalThis as Record<string, unknown>).Buffer
  Reflect.deleteProperty(globalThis, 'Buffer')
  try {
    return fn()
  } finally {
    if (saved !== undefined) (globalThis as Record<string, unknown>).Buffer = saved
  }
}

Deno.test('HMAC matches the known Razorpay-style vector (order_id|payment_id)', async () => {
  assertEquals(await hmacSha256Hex(SECRET, `${ORDER}|${PAYMENT}`), VECTOR)
})

Deno.test('valid signature is accepted without a global Buffer', async () => {
  const expected = await hmacSha256Hex(SECRET, `${ORDER}|${PAYMENT}`)
  withoutGlobalBuffer(() => assert(signaturesMatch(expected, VECTOR)))
})

Deno.test('tampered, truncated and empty signatures are rejected', async () => {
  const expected = await hmacSha256Hex(SECRET, `${ORDER}|${PAYMENT}`)
  withoutGlobalBuffer(() => {
    assert(!signaturesMatch(expected, VECTOR.replace(/.$/, '0')))
    assert(!signaturesMatch(expected, VECTOR.slice(0, 10)))
    assert(!signaturesMatch(expected, ''))
    assert(!signaturesMatch('', ''))
  })
})

Deno.test('a signature made with another secret is rejected', async () => {
  const wrong = await hmacSha256Hex('other-secret', `${ORDER}|${PAYMENT}`)
  assert(!signaturesMatch(await hmacSha256Hex(SECRET, `${ORDER}|${PAYMENT}`), wrong))
})
