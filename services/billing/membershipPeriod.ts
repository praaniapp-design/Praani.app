/**
 * Membership validity helpers for Profile display and entitlement fallbacks.
 * Capture writes use supabase/functions/_shared/capture.ts — keep rules aligned.
 */
import { membershipPeriodEnd } from '../../supabase/functions/_shared/capture'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Format a date in Asia/Kolkata as "23 Dec 2027" (receipt-style). */
export function formatMembershipValidUntil(isoOrDate: string | Date | number): string {
  const d =
    typeof isoOrDate === 'string' || typeof isoOrDate === 'number' ? new Date(isoOrDate) : isoOrDate
  if (Number.isNaN(d.getTime())) {
    return '-'
  }
  const parts = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'numeric',
    year: 'numeric',
  }).formatToParts(d)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const month = MONTHS[Number(get('month')) - 1] ?? ''
  return `${get('day')} ${month} ${get('year')}`
}

/**
 * End date for someone paying right now. Every plan runs 12 months from payment, and this uses the
 * same rule the server applies at capture, so the page never promises more than is granted.
 */
export function purchaseTerm(now: Date = new Date()): { end: Date; label: string } {
  const end = new Date(membershipPeriodEnd(now))
  return { end, label: formatMembershipValidUntil(end) }
}

/** Membership end for Profile and entitlement: always the end date stored on the payment. */
export function resolveMembershipValidUntil(periodEnd?: string | null): Date | null {
  if (!periodEnd) {
    return null
  }
  const stored = new Date(periodEnd)
  return Number.isFinite(stored.getTime()) ? stored : null
}

export function planLabelFromPaymentPlan(
  plan: string | null | undefined,
  copy: { planCorporate: string; planStandard: string; planTest: string }
): string {
  if (plan === 'annual_corporate') {
    return copy.planCorporate
  }
  if (plan === 'annual_test') {
    return copy.planTest
  }
  return copy.planStandard
}
