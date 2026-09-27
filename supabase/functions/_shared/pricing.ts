export const FULL_PAISE = 399900
export const CORPORATE_PAISE = 199900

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
 * Set MEMBERSHIP_CHECKOUT_PAISE=200 for a ₹2 smoke test; unset to restore ₹3999/₹1999.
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
