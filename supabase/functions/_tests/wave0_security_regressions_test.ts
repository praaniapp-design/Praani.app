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

Deno.test('pricing: corporate and other remain distinct and non-test', () => {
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
  assertStringIncludes(src, 'planCapture')
  assertStringIncludes(src, "pre.kind === 'replayed'")
  assertStringIncludes(src, 'replayed: true')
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
