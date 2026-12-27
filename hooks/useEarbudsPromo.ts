/**
 * Earbuds promotion state. Earbuds are the corporate Welcome Kit, bundled with membership
 * (never priced on their own).
 *  - 'join'    : not a member yet → show the offer
 *  - 'claim'   : corporate member who has not claimed the earbuds yet
 *  - 'none'    : claimed, public plan, or still loading → show nothing
 */
import { useEffect, useState } from 'react'
import { Platform } from 'react-native'
import { useAppSelector } from './useAppSelector'
import { getSupabase } from '../services/billing/supabase'
import { fetchOwnHeadphoneClaim } from '../services/billing/kitCheckout'
import { fetchLatestCapturedPayment } from '../services/billing/paymentReceipt'
import { MEMBERSHIP_CORPORATE_RUPEES } from '../constants/MembershipPricing'
import { normalizeClaimStatus } from '../services/billing/claimRules'

export type EarbudsPromoState = 'join' | 'claim' | 'none'

/** Preview-only QA override (never on praani.app): localStorage praani_qa_promo = join|claim|none */
function qaOverride(): EarbudsPromoState | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null
  try {
    if (/praani\.app$/.test(window.location.hostname)) return null
    const v = window.localStorage.getItem('praani_qa_promo')
    return v === 'join' || v === 'claim' || v === 'none' ? v : null
  } catch {
    return null
  }
}

export function useEarbudsPromo(): EarbudsPromoState {
  const isPro = useAppSelector((s) => s.billing.isPro)
  const [memberState, setMemberState] = useState<EarbudsPromoState>('none')

  useEffect(() => {
    if (!isPro) return
    let alive = true
    void (async () => {
      const supabase = getSupabase()
      if (!supabase) return
      try {
        const [claim, payment] = await Promise.all([
          fetchOwnHeadphoneClaim(supabase),
          fetchLatestCapturedPayment(supabase),
        ])
        const corporate = payment?.plan === 'annual_corporate'
        const claimed = !!claim && normalizeClaimStatus(claim.status) !== 'cancelled'
        if (alive) setMemberState(corporate && !claimed ? 'claim' : 'none')
      } catch {
        if (alive) setMemberState('none')
      }
    })()
    return () => {
      alive = false
    }
  }, [isPro])

  return qaOverride() ?? (isPro ? memberState : 'join')
}

const SPOT_KEY = 'praani_earbuds_spotlight_at'
const SPOT_EVERY_MS = 3 * 24 * 60 * 60 * 1000

/** At most once every 3 days. */
export function spotlightDue(now = Date.now()): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false
  try {
    const last = Number(window.localStorage.getItem(SPOT_KEY) || 0)
    return !last || now - last >= SPOT_EVERY_MS
  } catch {
    return false
  }
}
export function markSpotlightShown(now = Date.now()): void {
  try {
    window.localStorage.setItem(SPOT_KEY, String(now))
  } catch {
    /* ignore */
  }
}

export const PROMO_COPY = {
  priceLine: `₹${MEMBERSHIP_CORPORATE_RUPEES.toLocaleString('en-IN')} for 12 months`,
  calmLine: 'Premium earbuds for your daily calm moments',
  includedLine: 'Free with the corporate employee plan',
}
