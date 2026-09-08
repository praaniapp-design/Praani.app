import { useEffect, useRef } from 'react'
import { useAppDispatch } from './useAppDispatch'
import { store } from '../redux/store'
import { isBillingConfigured } from '../services/billing/billingConfig'
import { clearMemberLocalState } from '../services/billing/clearMemberLocalState'
import { getSupabase } from '../services/billing/supabase'
import { pullUserState, pushUserState, SYNC_SLICES } from '../services/sync/userStateSync'
import type { SyncSliceName } from '../services/sync/userStateSync'
import { syncPracticeDailyRollup } from '../services/sync/practiceDailyRollup'

const PUSH_DEBOUNCE_MS = 2500

/**
 * Two-way cross-device sync ("auto update"): pulls the signed-in user's
 * cloud state on mount/sign-in, and debounced-pushes local changes to any
 * of the synced slices. No-ops entirely when Supabase isn't configured.
 * Mount once under the Redux Provider (e.g. via BillingBootstrapRunner).
 *
 * Push is gated until the first pull for the current session completes, so
 * a previous member's leftover local state cannot be uploaded into a newly
 * signed-in member's cloud rows.
 */
export function useUserStateSync(): void {
  const dispatch = useAppDispatch()
  const pushEnabledRef = useRef(false)

  useEffect(() => {
    if (!isBillingConfigured()) {
      return
    }

    const runPull = async () => {
      pushEnabledRef.current = false
      await pullUserState(dispatch, store.getState)
      pushEnabledRef.current = true
    }

    void runPull()

    const supabase = getSupabase()
    if (!supabase) {
      return
    }
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        pushEnabledRef.current = false
        clearMemberLocalState(dispatch)
        return
      }
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'USER_UPDATED') {
        void runPull()
      }
    })
    return () => subscription.unsubscribe()
  }, [dispatch])

  useEffect(() => {
    if (!isBillingConfigured()) {
      return
    }

    let timer: ReturnType<typeof setTimeout> | null = null
    const dirty = new Set<SyncSliceName>()
    let prev = store.getState()

    const unsubscribe = store.subscribe(() => {
      if (!pushEnabledRef.current) {
        prev = store.getState()
        return
      }

      const next = store.getState()
      for (const slice of SYNC_SLICES) {
        if (next[slice] !== prev[slice]) {
          dirty.add(slice)
        }
      }
      prev = next
      if (dirty.size === 0) {
        return
      }

      if (timer) {
        clearTimeout(timer)
      }
      timer = setTimeout(() => {
        if (!pushEnabledRef.current) {
          dirty.clear()
          return
        }
        const slices = Array.from(dirty)
        dirty.clear()
        void pushUserState(dispatch, store.getState, slices)
        if (slices.includes('yoga')) {
          const sessions = store.getState().yoga?.completedSessions ?? []
          const supabase = getSupabase()
          if (supabase) {
            void syncPracticeDailyRollup(supabase, sessions)
          }
        }
      }, PUSH_DEBOUNCE_MS)
    })

    return () => {
      unsubscribe()
      if (timer) {
        clearTimeout(timer)
      }
    }
  }, [dispatch])
}
