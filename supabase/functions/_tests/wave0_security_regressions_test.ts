/**
 * Wave 0 security regression contract tests.
 *
 * Pure logic + source-text assertions — no live Supabase or Razorpay required.
 * Run from repo root (or this folder):
 *   deno test --allow-read supabase/functions/_tests/wave0_security_regressions_test.ts
 */
import {
  assert,
  assertEquals,
  assertStringIncludes,
} from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { dirname, fromFileUrl, join } from 'https://deno.land/std@0.224.0/path/mod.ts'
import { FULL_PAISE, planFromMemberType } from '../_shared/pricing.ts'

const here = dirname(fromFileUrl(import.meta.url))

function readSibling(relativePath: string): string {
  return Deno.readTextFileSync(join(here, relativePath))
}

Deno.test('pricing: planFromMemberType("test") charges full price (no TEST_PAISE bypass)', () => {
  const priced = planFromMemberType('test')
  assertEquals(priced.amountPaise, FULL_PAISE)
  assertEquals(priced.plan, 'annual_full')
  assertEquals(priced.memberType, 'other')
  // Guard: unknown / spoofed tiers must never under-price below full annual.
  assert(priced.amountPaise >= FULL_PAISE, 'test-tier spoof must not undercut full price')
})

Deno.test('pricing: corporate and other remain distinct and non-test', () => {
  assertEquals(planFromMemberType('corporate').amountPaise, 200000)
  assertEquals(planFromMemberType('other').amountPaise, FULL_PAISE)
  assertEquals(planFromMemberType(undefined).amountPaise, FULL_PAISE)
  assertEquals(planFromMemberType(null).amountPaise, FULL_PAISE)
})

Deno.test('create-razorpay-order: ignores body.memberType (server derives price from DB)', () => {
  // Relative path as documented — resolved from this test file, not process CWD.
  const src = Deno.readTextFileSync(join(here, '../create-razorpay-order/index.ts'))

  assert(
    !src.includes('planFromMemberType(memberType ||'),
    'must not price from body memberType via planFromMemberType(memberType || …)'
  )
  assert(
    src.includes('body.memberType is intentionally ignored') ||
      (src.includes('body.memberType') && src.includes('ignored')),
    'must document that body.memberType is ignored'
  )
  assertStringIncludes(src, 'planFromMemberType(member.member_type)')
})

Deno.test('send-web-push: fail-closed when PUSH_SEND_SECRET unset', () => {
  const src = readSibling('../send-web-push/index.ts')
  assertStringIncludes(src, 'if (!sendSecret)')
  assert(
    src.includes('Fail closed') || src.includes('fail closed') || src.includes('not configured'),
    'must fail closed (reject) when send secret is missing'
  )
})

Deno.test('verify-razorpay-payment: idempotent when existing.status === captured', () => {
  const src = readSibling('../verify-razorpay-payment/index.ts')
  assertStringIncludes(src, "existing.status === 'captured'")
})

Deno.test('member-auth: PIN lockout + paid re-register block', () => {
  const src = readSibling('../member-auth/index.ts')
  assertStringIncludes(src, 'MAX_PIN_ATTEMPTS')
  assertStringIncludes(src, 'pin_locked_until')
  assertStringIncludes(src, 'kit_payments')
})

Deno.test('member-auth: reset-pin reuses lockout; unlock errors are uniform', () => {
  const src = readSibling('../member-auth/index.ts')
  assertStringIncludes(src, "action === 'reset-pin'")
  assertStringIncludes(src, 'Unable to sign in with those details.')
  assertStringIncludes(src, 'Unable to reset PIN with those details.')
  assertStringIncludes(src, 'phone:${phone}')
})
