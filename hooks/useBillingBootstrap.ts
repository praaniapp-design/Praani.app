import { useCallback, useEffect } from 'react'
import { Platform } from 'react-native'
import { useAppDispatch } from './useAppDispatch'
import { bootstrapBilling, refreshBillingEntitlements } from '../services/billing/runBillingSync'
import { isBillingConfigured } from '../services/billing/billingConfig'
import { getSupabase } from '../services/billing/supabase'

/** Run once under the Redux Provider (e.g. mount a null child that uses this hook). */
export function useBillingBootstrap(): { refresh: () => Promise<void> } {
  const dispatch = useAppDispatch()

  const refresh = useCallback(async () => {
    await refreshBillingEntitlements(dispatch)
  }, [dispatch])

  useEffect(() => {
    void bootstrapBilling(dispatch)
  }, [dispatch])

  useEffect(() => {
    if (!isBillingConfigured()) {
      return
    }
    const supabase = getSupabase()
    if (!supabase) {
      return
    }
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refreshBillingEntitlements(dispatch)
    })
    return () => subscription.unsubscribe()
  }, [dispatch])

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return
    }
    const params = new URLSearchParams(window.location.search)
    if (params.get('checkout') !== 'success') {
      return
    }
    params.delete('checkout')
    const rest = params.toString()
    const next = `${window.location.pathname}${rest ? `?${rest}` : ''}${window.location.hash}`
    window.history.replaceState({}, '', next)
    void refreshBillingEntitlements(dispatch)
  }, [dispatch])

  return { refresh }
}
