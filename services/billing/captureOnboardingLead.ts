import { isValidIndianMobile, normalizeIndianMobile } from './indianPhone'
import { getOrCreateInstallId } from './installId'
import { getSupabase } from './supabase'
import { ensureKitAuthSession } from './runBillingSync'

/**
 * Persist free-onboarding name/mobile to Supabase for sales follow-up.
 *
 * Soft leads are welcome: name and/or mobile may be saved before OTP.
 * OTP verification is tracked separately (phoneVerified) and does not
 * gate lead capture — conversion follow-up needs early contact data.
 * Non-blocking: failures are swallowed so onboarding UX never stalls.
 */
export async function captureOnboardingLead(fields: {
  fullName?: string | null
  mobile?: string | null
  /** True only after MSG91 OTP succeeded on this device. */
  phoneVerified?: boolean
}): Promise<void> {
  if (!shouldCaptureOnboardingLead(fields)) {
    return
  }

  const name = (fields.fullName ?? '').trim()
  const digits = normalizeIndianMobile(fields.mobile ?? '')
  const mobile = isValidIndianMobile(digits) ? digits : ''
  const phoneVerified = Boolean(fields.phoneVerified)

  try {
    await ensureKitAuthSession()
  } catch {
    /* anon optional */
  }

  const supabase = getSupabase()
  if (!supabase) {
    return
  }

  try {
    const installId = await getOrCreateInstallId()
    await supabase.functions.invoke('capture-onboarding-lead', {
      body: {
        fullName: name.length >= 2 ? name : undefined,
        mobile: mobile || undefined,
        installId,
        source: 'onboarding',
        phoneVerified,
      },
    })
  } catch (e) {
    console.warn('[onboarding-lead] capture failed', e)
  }
}

/**
 * Capture when we have a valid mobile and/or a usable name (≥2 chars).
 * Verified flag is optional — unverified leads are valid for follow-up.
 */
export function shouldCaptureOnboardingLead(fields: {
  fullName?: string | null
  mobile?: string | null
  phoneVerified?: boolean
}): boolean {
  const name = (fields.fullName ?? '').trim()
  const digits = normalizeIndianMobile(fields.mobile ?? '')
  const hasName = name.length >= 2
  const hasMobile = isValidIndianMobile(digits)
  return hasName || hasMobile
}
