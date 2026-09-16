import { isValidIndianMobile, normalizeIndianMobile } from './indianPhone'
import { getOrCreateInstallId } from './installId'
import { getSupabase } from './supabase'
import { ensureKitAuthSession } from './runBillingSync'

/**
 * Persist free-onboarding name/mobile to Supabase for sales follow-up.
 * Only stores OTP-verified mobiles (phoneVerified: true).
 * Non-blocking: failures are swallowed so onboarding UX never stalls.
 */
export async function captureOnboardingLead(fields: {
  fullName?: string | null
  mobile?: string | null
  /** Required — leads must not use unverified numbers. */
  phoneVerified?: boolean
}): Promise<void> {
  if (!fields.phoneVerified) {
    return
  }
  const name = (fields.fullName ?? '').trim()
  const digits = normalizeIndianMobile(fields.mobile ?? '')
  const mobile = isValidIndianMobile(digits) ? digits : ''
  if (!mobile) {
    return
  }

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
        fullName: name || undefined,
        mobile,
        installId,
        source: 'onboarding',
        phoneVerified: true,
      },
    })
  } catch (e) {
    console.warn('[onboarding-lead] capture failed', e)
  }
}

/** Same validation gate — verified mobile only. */
export function shouldCaptureOnboardingLead(fields: {
  fullName?: string | null
  mobile?: string | null
  phoneVerified?: boolean
}): boolean {
  if (!fields.phoneVerified) {
    return false
  }
  const digits = normalizeIndianMobile(fields.mobile ?? '')
  return isValidIndianMobile(digits)
}
