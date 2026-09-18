import { createSelector } from '@reduxjs/toolkit'
import { isValidIndianMobile, normalizeIndianMobile } from './indianPhone'

export type PhoneTrust = {
  /** Trusted 10-digit Indian mobile on this install, or null. */
  verifiedPhone: string | null
  /** True when this install already completed MSG91 (or member session) for a phone. */
  isTrustedOnThisInstall: boolean
  displayName: string | null
}

/**
 * Single source of truth for “do we already trust a mobile on this device?”
 * Trusted → never open OTP / payment-gate / Razorpay contact again for that number.
 */
export function resolvePhoneTrust(
  billing:
    | {
        isPhoneVerified?: boolean | null
        verifiedPhone?: string | null
        phoneOtpVerifiedPhone?: string | null
        username?: string | null
        displayName?: string | null
        phoneOtpSkipped?: boolean | null
      }
    | null
    | undefined
): PhoneTrust {
  const displayName = billing?.displayName?.trim() || null

  if (billing?.phoneOtpSkipped) {
    return { verifiedPhone: null, isTrustedOnThisInstall: false, displayName }
  }

  const candidates = [
    billing?.verifiedPhone,
    billing?.phoneOtpVerifiedPhone,
    billing?.isPhoneVerified ? billing?.username : null,
  ]

  for (const raw of candidates) {
    if (!raw) {
      continue
    }
    const digits = normalizeIndianMobile(raw)
    if (isValidIndianMobile(digits)) {
      return {
        verifiedPhone: digits,
        isTrustedOnThisInstall: true,
        displayName,
      }
    }
  }

  return { verifiedPhone: null, isTrustedOnThisInstall: false, displayName }
}

export const selectPhoneTrust = createSelector(
  [(state: { billing?: Parameters<typeof resolvePhoneTrust>[0] }) => state.billing],
  (billing): PhoneTrust => resolvePhoneTrust(billing)
)

/** True when `candidate` is the same trusted phone already verified on this install. */
export function isTrustedPhoneMatch(
  trust: PhoneTrust,
  candidate: string | null | undefined
): boolean {
  if (!trust.isTrustedOnThisInstall || !trust.verifiedPhone || !candidate) {
    return false
  }
  return normalizeIndianMobile(candidate) === trust.verifiedPhone
}
