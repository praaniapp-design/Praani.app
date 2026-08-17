/** Yearly membership (INR). Amounts charged as-is — no extra GST line. */

export const MEMBERSHIP_FULL_RUPEES = 4000
export const MEMBERSHIP_CORPORATE_RUPEES = 2000
export const MEMBERSHIP_FULL_PAISE = MEMBERSHIP_FULL_RUPEES * 100
export const MEMBERSHIP_CORPORATE_PAISE = MEMBERSHIP_CORPORATE_RUPEES * 100

export const MEMBERSHIP_CURRENCY = 'INR'
export const MEMBERSHIP_PRODUCT_NAME = 'Membership'
export const MEMBERSHIP_PERIOD_DAYS = 365

export type MembershipPlan = 'annual_full' | 'annual_corporate'
export type MemberType = 'corporate' | 'other'

export function planFromMemberType(type: MemberType | null | undefined): MembershipPlan {
  return type === 'corporate' ? 'annual_corporate' : 'annual_full'
}

export function rupeesForPlan(plan: MembershipPlan): number {
  return plan === 'annual_corporate' ? MEMBERSHIP_CORPORATE_RUPEES : MEMBERSHIP_FULL_RUPEES
}

export function paiseForPlan(plan: MembershipPlan): number {
  return plan === 'annual_corporate' ? MEMBERSHIP_CORPORATE_PAISE : MEMBERSHIP_FULL_PAISE
}
