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
import {
  FULL_PAISE,
  CORPORATE_PAISE,
  planFromMemberType,
  applyCheckoutPaiseOverride,
} from '../_shared/pricing.ts'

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

Deno.test('pricing: corporate and other use catalog paise (not a test tier)', () => {
  assertEquals(planFromMemberType('corporate').amountPaise, 199900)
  assertEquals(planFromMemberType('other').amountPaise, FULL_PAISE)
  assertEquals(planFromMemberType(undefined).amountPaise, FULL_PAISE)
  assertEquals(planFromMemberType(null).amountPaise, FULL_PAISE)
})

Deno.test('pricing: applyCheckoutPaiseOverride only from numeric secret (≥100 paise)', () => {
  assertEquals(applyCheckoutPaiseOverride(FULL_PAISE, undefined), FULL_PAISE)
  assertEquals(applyCheckoutPaiseOverride(FULL_PAISE, ''), FULL_PAISE)
  assertEquals(applyCheckoutPaiseOverride(FULL_PAISE, '99'), FULL_PAISE)
  assertEquals(applyCheckoutPaiseOverride(FULL_PAISE, '200'), 200)
  assertEquals(applyCheckoutPaiseOverride(CORPORATE_PAISE, '200'), 200)
})

Deno.test('create-razorpay-order: uses applyCheckoutPaiseOverride (not body amount)', () => {
  const src = Deno.readTextFileSync(join(here, '../create-razorpay-order/index.ts'))
  assertStringIncludes(src, 'applyCheckoutPaiseOverride')
  assertStringIncludes(src, 'MEMBERSHIP_CHECKOUT_PAISE')
  assert(
    !src.includes('body.amount') && !src.includes('body?.amount'),
    'must not take amount from request body'
  )
})

Deno.test('create-razorpay-order: prices from catalog plan, not body amount or member_type', () => {
  const src = Deno.readTextFileSync(join(here, '../create-razorpay-order/index.ts'))

  assert(
    !src.includes('planFromMemberType(member.member_type)'),
    'must not price from the stored member_type'
  )
  assert(!src.includes('body.amount') && !src.includes('body?.amount'), 'must not read body.amount')
  assertStringIncludes(src, 'priceForPlan')
  assertStringIncludes(src, 'MEMBERSHIP_CHECKOUT_PAISE_ALLOW')
  assert(
    src.includes('intentionally ignored'),
    'must document that client amount and member_type are ignored'
  )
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
  assertStringIncludes(src, 'planCapture')
  assertStringIncludes(src, "pre.kind === 'replayed'")
  assertStringIncludes(src, 'replayed: true')
})

Deno.test('member-auth: profile update cannot set member_type or verify work email', () => {
  const src = readSibling('../member-auth/index.ts')
  assert(
    !src.includes('member_type: memberType'),
    'update-profile must not write member_type from the request'
  )
  assert(
    !/work_email_verified_at\s*[:=]\s*now/.test(src),
    'saving billing details must not mark the work email verified'
  )
})

Deno.test('welcome kit claim requires corporate plan and a real period end', () => {
  const src = readSibling('../submit-welcome-kit-claim/index.ts')
  assertStringIncludes(src, ".eq('plan', 'annual_corporate')")
  assert(!src.includes('period_end.is.null'), 'null period_end must not count as active')
})

Deno.test('member-auth: PIN actions retired — OTP only', () => {
  const src = readSibling('../member-auth/index.ts')
  assertStringIncludes(src, 'PIN sign-in is retired')
  assertStringIncludes(src, "action === 'otp-login'")
  assertStringIncludes(src, 'verifyMsg91AccessToken')
  assert(
    !src.includes('Unable to sign in with those details.'),
    'legacy PIN unlock AUTH_FAIL must be removed'
  )
})

Deno.test('member-auth: MSG91 verifyAccessToken on verify-otp-token + otp-login', () => {
  const src = readSibling('../member-auth/index.ts')
  assertStringIncludes(src, "action === 'verify-otp-token'")
  assertStringIncludes(src, "action === 'otp-login'")
  assertStringIncludes(src, 'verifyMsg91AccessToken')
  assertStringIncludes(src, 'msg91PhoneMatches')
  assertStringIncludes(src, 'requireMsg91OrInstallAttestation')
  assertStringIncludes(src, 'recordPhoneOtpAttestation')
  assertStringIncludes(src, 'phone_verified_at')
  assertStringIncludes(src, 'last_install_id')
  const helper = readSibling('../_shared/msg91Widget.ts')
  assertStringIncludes(helper, 'verifyAccessToken')
  assertStringIncludes(helper, 'MSG91_AUTH_KEY')
  assertStringIncludes(helper, 'application/x-www-form-urlencoded')
})

Deno.test('member-auth: register OTP fail-closed unless MSG91_REQUIRE_OTP=false', () => {
  const src = readSibling('../member-auth/index.ts')
  assertStringIncludes(src, 'function msg91OtpRequired')
  assertStringIncludes(src, "raw !== 'false'")
  assert(
    !src.includes("?? '').toLowerCase() === 'true'"),
    'must not default-off OTP with === true opt-in'
  )
  assertStringIncludes(src, 'msg91OtpRequired()')
})

Deno.test('capture-onboarding-lead: never rebinds install_id on existing mobile', () => {
  const src = readSibling('../capture-onboarding-lead/index.ts')
  assertStringIncludes(src, 'never steal OTP attestation')
  assertStringIncludes(src, 'safeUpdate')
  assert(
    !/update\(row\)/.test(src),
    'must not update entire row including install_id on existing mobile'
  )
  assertStringIncludes(src, 'phone_verified_at')
})
