/** Yearly membership (INR). Amounts charged as-is — no extra GST line. */

export const MEMBERSHIP_FULL_RUPEES = 3999
export const MEMBERSHIP_CORPORATE_RUPEES = 1999
/** Retail value shown for corporate signup headphones gift (not charged). */
export const MEMBERSHIP_HEADPHONES_RUPEES = 1500

export const MEMBERSHIP_FULL_PAISE = MEMBERSHIP_FULL_RUPEES * 100
export const MEMBERSHIP_CORPORATE_PAISE = MEMBERSHIP_CORPORATE_RUPEES * 100

export const MEMBERSHIP_CURRENCY = 'INR'
export const MEMBERSHIP_PRODUCT_NAME = 'Membership'
export const MEMBERSHIP_PERIOD_DAYS = 365

/** Legacy `annual_test` may still appear on historical receipts. */
export type MembershipPlan = 'annual_full' | 'annual_corporate' | 'annual_test'
/** Legacy `test` may still appear on historical member_accounts rows. */
export type MemberType = 'corporate' | 'other' | 'test'

export function planFromMemberType(type: MemberType | null | undefined): MembershipPlan {
  if (type === 'corporate') {
    return 'annual_corporate'
  }
  // Legacy `test` maps to full — server no longer creates ₹1 orders.
  return 'annual_full'
}

/** Catalog / checkout display price for the selected plan. */
export function catalogRupeesForPlan(plan: MembershipPlan): number {
  if (plan === 'annual_corporate') {
    return MEMBERSHIP_CORPORATE_RUPEES
  }
  return MEMBERSHIP_FULL_RUPEES
}

/** Public list price shown struck-through on the corporate card. */
export function corporateCompareAtRupees(): number {
  return MEMBERSHIP_FULL_RUPEES
}

export function corporateSavingsRupees(): number {
  return MEMBERSHIP_FULL_RUPEES - MEMBERSHIP_CORPORATE_RUPEES
}

/** Same as catalog — Corporate ₹1,999 / Public ₹3,999. */
export function rupeesForPlan(plan: MembershipPlan): number {
  return catalogRupeesForPlan(plan)
}

export function paiseForPlan(plan: MembershipPlan): number {
  return rupeesForPlan(plan) * 100
}
