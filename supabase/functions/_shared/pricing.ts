/**
 * Live test amounts on preview/content-v2.
 * Membership and kit amounts are the app catalog constants, not a second copy.
 * Corporate ₹1 (100 paise), public ₹2 (200 paise). Kit total follows KitPricing.
 * See docs/TEST-PRICES.md.
 */
import {
  MEMBERSHIP_CORPORATE_PAISE,
  MEMBERSHIP_FULL_PAISE,
} from '../../../constants/MembershipPricing.ts'
import { KIT_TOTAL_PAISE as KIT_CATALOG_TOTAL_PAISE } from '../../../constants/KitPricing.ts'

export const FULL_PAISE = MEMBERSHIP_FULL_PAISE
export const CORPORATE_PAISE = MEMBERSHIP_CORPORATE_PAISE
/** Wellness kit charged total (base + GST). ₹1 / 100 paise. */
export const KIT_ORDER_PAISE = KIT_CATALOG_TOTAL_PAISE

export type MemberType = 'corporate' | 'other'

export type CheckoutPlan = 'annual_full' | 'annual_corporate'

export function planFromMemberType(type: string | null | undefined): {
  plan: CheckoutPlan
  amountPaise: number
  memberType: MemberType
} {
  if (type === 'corporate') {
    return { plan: 'annual_corporate', amountPaise: CORPORATE_PAISE, memberType: 'corporate' }
  }
  return { plan: 'annual_full', amountPaise: FULL_PAISE, memberType: 'other' }
}

/**
 * Official checkout price. Accepts only the two catalog plans.
 * Returns null for anything else, including client-sent amounts or member_type.
 */
export function priceForPlan(plan: string | null | undefined): {
  plan: CheckoutPlan
  amountPaise: number
  memberType: MemberType
} | null {
  if (plan === 'annual_corporate') {
    return { plan: 'annual_corporate', amountPaise: CORPORATE_PAISE, memberType: 'corporate' }
  }
  if (plan === 'annual_full') {
    return { plan: 'annual_full', amountPaise: FULL_PAISE, memberType: 'other' }
  }
  return null
}

/**
 * Optional live checkout override (server secrets only).
 * Pass Deno.env.get('MEMBERSHIP_CHECKOUT_PAISE') from the Edge Function.
 * Catalog is corporate ₹1 and public ₹2. An override still replaces the catalog amount when allowed.
 * Unset MEMBERSHIP_CHECKOUT_PAISE to charge the catalog constants.
 * Checkout also requires MEMBERSHIP_CHECKOUT_PAISE_ALLOW=true, so a leftover
 * secret cannot change production prices by itself.
 * Never read from the request body — clients cannot spoof this.
 */
export function applyCheckoutPaiseOverride(
  amountPaise: number,
  rawOverride?: string | null
): number {
  const n = Number.parseInt(String(rawOverride ?? '').trim(), 10)
  if (!Number.isFinite(n) || n < 100) {
    return amountPaise
  }
  return n
}
