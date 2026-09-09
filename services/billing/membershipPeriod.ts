/**
 * Membership validity helpers for Profile display and entitlement fallbacks.
 * Capture writes use supabase/functions/_shared/capture.ts — keep rules aligned.
 */
import {
  corporateFinancialYearEnd,
  MEMBERSHIP_PERIOD_MS,
} from '../../supabase/functions/_shared/capture'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Format a date in Asia/Kolkata as "31 Mar 2027" (receipt-style). */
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

function planPeriodEnd(plan: string | null | undefined, paidAt: Date): Date {
  if (plan === 'annual_corporate') {
    return new Date(corporateFinancialYearEnd(paidAt))
  }
  return new Date(paidAt.getTime() + MEMBERSHIP_PERIOD_MS)
}

/**
 * Resolve membership end for Profile "Valid until" and entitlement fallbacks.
 * - Corporate: Indian FY end (31 Mar) for the payment date, unless stored
 *   period_end is earlier (duplicate/refund capture path).
 * - Public / other: one year from subscription (stored period_end, else paidAt + 365d).
 */
export function resolveMembershipValidUntil(opts: {
  plan: string | null | undefined
  periodEnd?: string | null
  paidAt?: string | null
}): Date | null {
  const paidAt = opts.paidAt ? new Date(opts.paidAt) : null
  const paidOk = Boolean(paidAt && Number.isFinite(paidAt.getTime()))
  const computed = paidOk ? planPeriodEnd(opts.plan, paidAt!) : null

  if (opts.periodEnd) {
    const stored = new Date(opts.periodEnd)
    if (Number.isFinite(stored.getTime())) {
      if (opts.plan === 'annual_corporate' && computed) {
        return stored.getTime() < computed.getTime() ? stored : computed
      }
      return stored
    }
  }

  return computed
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
