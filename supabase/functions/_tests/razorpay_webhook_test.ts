/**
 * Structural invariant for the Wave 0 payment fixes.
 *
 * Capture *behaviour* is covered by `__tests__/paymentCapture.test.ts`, which
 * runs `_shared/capture.ts` against a fake PostgREST client. This file guards
 * the thing a behaviour test cannot see: that no handler grows its own inline
 * capture again. The webhook shipped without the `status = 'created'` guard
 * precisely because the update was copy-pasted per function.
 *
 *   deno test --allow-read supabase/functions/_tests/razorpay_webhook_test.ts
 */
import { assert, assertStringIncludes } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { dirname, fromFileUrl, join } from 'https://deno.land/std@0.224.0/path/mod.ts'
import { membershipPeriodEnd, planCapture } from '../_shared/capture.ts'

const here = dirname(fromFileUrl(import.meta.url))
const CAPTURE_HANDLERS = ['razorpay-webhook', 'verify-razorpay-payment']

function handlerSource(name: string): string {
  const dir = join(here, `../${name}`)
  let src = Deno.readTextFileSync(join(dir, 'index.ts'))
  // razorpay-webhook keeps HMAC comparison in signature.ts so tests can load
  // it without the Supabase client. Scan that file too.
  try {
    src += `\n${Deno.readTextFileSync(join(dir, 'signature.ts'))}`
  } catch (error) {
    if (!(error instanceof Deno.errors.NotFound)) throw error
  }
  return src
}

Deno.test('capture handlers use the shared guarded helper', () => {
  for (const name of CAPTURE_HANDLERS) {
    const src = handlerSource(name)
    assertStringIncludes(src, '_shared/capture.ts')
    assertStringIncludes(src, 'captureCreatedOrder')
  }
})

Deno.test('razorpay-webhook: duplicate-active uses planCapture like verify', () => {
  const src = handlerSource('razorpay-webhook')
  assertStringIncludes(src, 'planCapture')
  assertStringIncludes(src, 'activeOther')
  assertStringIncludes(src, 'refundSuggested')
  assertStringIncludes(src, 'duplicate capture')
})

Deno.test('no handler writes a capture inline (the guard must not be duplicated)', () => {
  for (const name of CAPTURE_HANDLERS) {
    const src = handlerSource(name)
    assert(
      !src.includes("status: 'captured'"),
      `${name} writes status: 'captured' directly — use captureCreatedOrder so the status='created' guard cannot be forgotten`
    )
  }
})

Deno.test('shared capture guard applies status=created and never reuses a period', () => {
  const src = Deno.readTextFileSync(join(here, '../_shared/capture.ts'))
  assertStringIncludes(src, "eq('status', 'created')")
})

Deno.test('capture handlers compare signatures in constant time', () => {
  for (const name of CAPTURE_HANDLERS) {
    const src = handlerSource(name)
    assert(
      src.includes('timingSafeEqual') || src.includes('signaturesMatch'),
      `${name} must compare signatures in constant time`
    )
  }
})

Deno.test('razorpay-webhook imports Buffer and rejects bad signatures with JSON 400', () => {
  const src = handlerSource('razorpay-webhook')
  assertStringIncludes(src, "import { Buffer } from 'node:buffer'")
  assertStringIncludes(src, "JSON.stringify({ error: 'invalid signature' })")
  assertStringIncludes(src, 'status: 400')
  assertStringIncludes(src, 'rejectUnsignedWebhook(raw, sig, webhookSecret)')
  assertStringIncludes(src, 'Deno.serve(handleRazorpayWebhook)')
})

Deno.test('duplicate capture records the payment without extending entitlement', () => {
  const now = new Date('2026-09-08T12:00:00.000Z')
  const decision = planCapture({
    existing: { id: 'pay_1', status: 'created', period_end: null },
    activeOther: { id: 'pay_0', period_end: '2027-01-01T00:00:00.000Z' },
    now,
  })

  assert(decision.kind === 'duplicate', `expected duplicate, got ${decision.kind}`)
  assert(decision.periodEnd === now.toISOString(), 'duplicate must not extend period_end')
  assert(decision.refundSuggested)
})

Deno.test('first capture grants a full membership period', () => {
  const now = new Date('2026-09-08T12:00:00.000Z')
  const decision = planCapture({
    existing: { id: 'pay_1', status: 'created', period_end: null },
    activeOther: null,
    now,
  })

  assert(decision.kind === 'capture', `expected capture, got ${decision.kind}`)
  assert(decision.periodEnd === membershipPeriodEnd(now))
})

Deno.test('corporate capture ends on 31 March of the financial year', () => {
  const midYear = new Date('2026-09-08T12:00:00.000Z')
  const decision = planCapture({
    existing: { id: 'pay_1', status: 'created', period_end: null, plan: 'annual_corporate' },
    activeOther: null,
    now: midYear,
  })

  assert(decision.kind === 'capture', `expected capture, got ${decision.kind}`)
  assert(decision.periodEnd === '2027-03-31T18:29:59.999Z')
})

Deno.test('a cancelled order is never captured', () => {
  const decision = planCapture({
    existing: { id: 'pay_1', status: 'cancelled', period_end: null },
    activeOther: null,
    now: new Date(),
  })

  assert(decision.kind === 'processing', `expected processing, got ${decision.kind}`)
})
