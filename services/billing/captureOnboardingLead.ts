import { isValidIndianMobile, normalizeIndianMobile } from './indianPhone'
import { getOrCreateInstallId } from './installId'
import { getSupabase } from './supabase'
import { ensureKitAuthSession } from './runBillingSync'
import { loadAttribution } from './attribution'

export const FOLLOWUP_CONSENT_VERSION = 'followup-v1-2026-10-28'
export const FOLLOWUP_CONSENT_TEXT =
  'Send me tips and plan updates on SMS or WhatsApp. I can stop any time.'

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
  email?: string | null
  /** Explicit opt-in to follow-up messages. undefined = no change. */
  followupConsent?: boolean
  answers?: Record<string, unknown>
  source?: string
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
    const attr = loadAttribution()
    await supabase.functions.invoke('capture-onboarding-lead', {
      body: {
        fullName: name.length >= 2 ? name : undefined,
        mobile: mobile || undefined,
        installId,
        source: fields.source ?? 'onboarding',
        phoneVerified,
        email: fields.email || undefined,
        followupConsent: fields.followupConsent,
        consentVersion: fields.followupConsent !== undefined ? FOLLOWUP_CONSENT_VERSION : undefined,
        answers: fields.answers,
        utm: attr?.utm,
        referrer: attr?.referrer,
        landingPath: attr?.landingPath,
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

const TOUCH_KEY = 'praani.lead.touch.v1'
type KV = { getItem(k: string): string | null; setItem(k: string, v: string): void }

/** Once a day, mark the lead active (last_active_at). Only for a verified mobile. */
export function touchLeadDaily(
  mobile: string | null | undefined,
  today = new Date().toISOString().slice(0, 10)
): boolean {
  if (!mobile || !isValidIndianMobile(normalizeIndianMobile(mobile))) return false
  try {
    // eslint-disable-next-line no-undef
    const s = (globalThis as unknown as { localStorage?: KV }).localStorage
    if (!s || s.getItem(TOUCH_KEY) === today) return false
    s.setItem(TOUCH_KEY, today)
  } catch {
    return false
  }
  void captureOnboardingLead({ mobile, source: 'app_open' })
  return true
}
