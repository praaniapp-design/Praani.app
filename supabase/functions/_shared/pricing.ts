export const FULL_PAISE = 399900
export const CORPORATE_PAISE = 199900

export type MemberType = 'corporate' | 'other'

export function planFromMemberType(type: string | null | undefined): {
  plan: 'annual_full' | 'annual_corporate'
  amountPaise: number
  memberType: MemberType
} {
  if (type === 'corporate') {
    return { plan: 'annual_corporate', amountPaise: CORPORATE_PAISE, memberType: 'corporate' }
  }
  return { plan: 'annual_full', amountPaise: FULL_PAISE, memberType: 'other' }
}

/**
 * Optional live checkout override (server secrets only).
 * Pass Deno.env.get('MEMBERSHIP_CHECKOUT_PAISE') from the Edge Function.
 * Set MEMBERSHIP_CHECKOUT_PAISE=200 for a ₹2 smoke test; unset to restore ₹3999/₹1999.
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
