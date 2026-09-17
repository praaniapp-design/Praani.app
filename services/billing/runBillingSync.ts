import type { AppDispatch } from '../../redux/store'
import {
  setBootstrapComplete,
  setEntitlements,
  setInstallId,
  setSyncError,
  setSessionNeedsRecovery,
} from '../../redux/billingSlice'
import { isBillingConfigured } from './billingConfig'
import { fetchEntitlements } from './entitlementSync'
import { getOrCreateInstallId } from './installId'
import { getSupabase } from './supabase'

export async function refreshBillingEntitlements(dispatch: AppDispatch): Promise<void> {
  if (!isBillingConfigured()) {
    return
  }
  const supabase = getSupabase()
  if (!supabase) {
    return
  }
  try {
    const snap = await fetchEntitlements(supabase)
    dispatch(setEntitlements(snap))
    dispatch(setSyncError(null))
  } catch (e) {
    dispatch(setSyncError(e instanceof Error ? e.message : String(e)))
  }
}

export async function bootstrapBilling(dispatch: AppDispatch): Promise<void> {
  if (!isBillingConfigured()) {
    dispatch(setBootstrapComplete(true))
    return
  }
  const supabase = getSupabase()
  if (!supabase) {
    dispatch(setBootstrapComplete(true))
    return
  }
  try {
    const installId = await getOrCreateInstallId()
    dispatch(setInstallId(installId))

    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (!session) {
      const { error } = await supabase.auth.signInAnonymously()
      if (error && !error.message?.toLowerCase().includes('anonymous')) {
        // Could not establish any session — mark for recovery prompt
        dispatch(setSessionNeedsRecovery(true))
        throw new Error(error.message)
      }
    }

    // Clear any prior recovery flag if we now have a valid session
    dispatch(setSessionNeedsRecovery(false))

    const snap = await fetchEntitlements(supabase)
    dispatch(setEntitlements(snap))
    dispatch(setSyncError(null))
  } catch (e) {
    dispatch(setSyncError(e instanceof Error ? e.message : String(e)))
  } finally {
    dispatch(setBootstrapComplete(true))
  }
}

/** Ensure Supabase session for kit pay / claim. Registration creates a session if needed. */
export async function ensureKitAuthSession(): Promise<void> {
  const supabase = getSupabase()
  if (!supabase) {
    throw new Error('Could not start an account session. Check your connection and try again.')
  }
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (session) {
    return
  }
  const { error } = await supabase.auth.signInAnonymously()
  if (error) {
    // Anonymous sign-in is optional — member-auth register creates a real session.
    if (error.message?.toLowerCase().includes('anonymous')) {
      return
    }
    throw new Error(error.message)
  }
}
