import { useMemo } from 'react'
import { useAppSelector } from './useAppSelector'
import { selectIsPro } from '../services/billing/contentAccess'
import { isPaywallEnabled } from '../services/billing/billingConfig'
import type { Entitlement } from '../moment/logic/access'

/** Plan state for gating Moment content. `known` is session-only, so a cold start never locks a member. */
/** QA only: `?plan=free` pins the free plan (it can only lock, never unlock) so locked states can be reviewed. */
function qaFreePlan(): boolean {
  return typeof window !== 'undefined' && /[?&]plan=free\b/.test(window.location?.search ?? '')
}

export function useEntitlement(): Entitlement {
  const isPro = useAppSelector((s) => selectIsPro(s))
  const known = useAppSelector((s) => !!s.billing?.entitlementsChecked && !s.billing?.lastSyncError)
  return useMemo(
    () =>
      qaFreePlan()
        ? { paywallOn: true, isPro: false, known: true }
        : { paywallOn: isPaywallEnabled(), isPro, known },
    [isPro, known]
  )
}
