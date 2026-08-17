import { useCallback, useMemo } from 'react'
import { useAppDispatch } from './useAppDispatch'
import { useAppSelector } from './useAppSelector'
import { isBillingConfigured } from '../services/billing/billingConfig'
import { selectIsPro } from '../services/billing/contentAccess'
import { refreshBillingEntitlements } from '../services/billing/runBillingSync'

export function useEntitlements() {
  const dispatch = useAppDispatch()
  const billing = useAppSelector((s) => s.billing)
  const configured = isBillingConfigured()
  const isPro = useAppSelector(selectIsPro)

  const refreshEntitlements = useCallback(async () => {
    await refreshBillingEntitlements(dispatch)
  }, [dispatch])

  return useMemo(
    () => ({
      isConfigured: configured,
      isPro,
      planExpiresAt: billing.planExpiresAt,
      lastSyncedAt: billing.lastSyncedAt,
      bootstrapComplete: billing.bootstrapComplete,
      linkedEmail: billing.linkedEmail,
      username: billing.username,
      lastSyncError: billing.lastSyncError,
      installId: billing.installId,
      displayName: billing.displayName,
      refreshEntitlements,
    }),
    [
      configured,
      isPro,
      billing.planExpiresAt,
      billing.lastSyncedAt,
      billing.bootstrapComplete,
      billing.linkedEmail,
      billing.username,
      billing.lastSyncError,
      billing.installId,
      billing.displayName,
      refreshEntitlements,
    ]
  )
}
