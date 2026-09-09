import { isValidIndianMobile, normalizeIndianMobile } from './indianPhone'
import { getOrCreateInstallId } from './installId'
import { getSupabase } from './supabase'
import { ensureKitAuthSession } from './runBillingSync'

/**
 * Persist free-onboarding name/mobile to Supabase for sales follow-up.
 * Non-blocking: failures are swallowed so onboarding UX never stalls.
 */
export async function captureOnboardingLead(fields: {
  fullName?: string | null
  mobile?: string | null
}): Promise<void> {
  const name = (fields.fullName ?? '').trim()
  const digits = normalizeIndianMobile(fields.mobile ?? '')
  const mobile = isValidIndianMobile(digits) ? digits : ''
  if (!mobile && name.length < 2) {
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
        mobile: mobile || undefined,
        installId,
        source: 'onboarding',
      },
    })
  } catch (e) {
    console.warn('[onboarding-lead] capture failed', e)
  }
}

/** Same validation gate as the edge function. */
export function shouldCaptureOnboardingLead(fields: {
  fullName?: string | null
  mobile?: string | null
}): boolean {
  const name = (fields.fullName ?? '').trim()
  const digits = normalizeIndianMobile(fields.mobile ?? '')
  return isValidIndianMobile(digits) || name.length >= 2
}
