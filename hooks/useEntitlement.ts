import { useMemo } from 'react'
import { useAppSelector } from './useAppSelector'
import { selectIsPro } from '../services/billing/contentAccess'
import { isPaywallEnabled } from '../services/billing/billingConfig'
import type { Entitlement } from '../moment/logic/access'

/** Plan state for gating Moment content. `known` is session-only, so a cold start never locks a member. */
export function useEntitlement(): Entitlement {
  const isPro = useAppSelector((s) => selectIsPro(s))
  const known = useAppSelector((s) => !!s.billing?.entitlementsChecked && !s.billing?.lastSyncError)
  return useMemo(() => ({ paywallOn: isPaywallEnabled(), isPro, known }), [isPro, known])
}
