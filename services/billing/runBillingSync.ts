import type { AppDispatch } from '../../redux/store'
import {
  setBootstrapComplete,
  setEntitlements,
  setGoogleMember,
  setInstallId,
  setSyncError,
  setSessionNeedsRecovery,
} from '../../redux/billingSlice'
import { isEmailOrGoogleAuthUser, oauthCallbackPending } from '../auth/googleIdentity'
import { isBillingConfigured } from './billingConfig'
import { fetchEntitlements } from './entitlementSync'
import { getOrCreateInstallId } from './installId'
import { linkGoogleMember } from './memberAuth'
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

    let {
      data: { session },
    } = await supabase.auth.getSession()
    if (!session && oauthCallbackPending()) {
      await new Promise((resolve) => setTimeout(resolve, 400))
      const again = await supabase.auth.getSession()
      session = again.data.session
    }
    // Anonymous sign-in is off in Supabase; only try it when explicitly enabled.
    if (!session && process.env.EXPO_PUBLIC_ENABLE_ANON_AUTH === 'true') {
      const { error } = await supabase.auth.signInAnonymously()
      if (error && !error.message?.toLowerCase().includes('anonymous')) {
        // Could not establish any session — mark for recovery prompt
        dispatch(setSessionNeedsRecovery(true))
        throw new Error(error.message)
      }
      const refreshed = await supabase.auth.getSession()
      session = refreshed.data.session
    }

    if (session?.user && isEmailOrGoogleAuthUser(session.user)) {
      try {
        const linked = await linkGoogleMember(supabase)
        dispatch(
          setGoogleMember({
            email: linked.authEmail,
            name: linked.fullName,
            needsMobile: Boolean(linked.needsMobile),
          })
        )
      } catch {
        /* Sign-in screen surfaces the error if linking is still required. */
      }
    }

    // No session = signed-out visitor: record a checked "not a member" plan so content
    // gates stay locked. Skipping this would leave the plan unknown and open the gates.
    const snap = session
      ? await fetchEntitlements(supabase)
      : { isPro: false, planExpiresAt: null, linkedEmail: null, username: null, fullName: null }
    dispatch(setEntitlements(snap))
    dispatch(setSyncError(null))
    // Only clear recovery after a full successful bootstrap
    dispatch(setSessionNeedsRecovery(false))
  } catch (e) {
    dispatch(setSyncError(e instanceof Error ? e.message : String(e)))
    // Keep sessionNeedsRecovery true if it was set; also flag when entitlements
    // fail after we already had a session (caller may have been Pro on device).
    // Do not force-clear here — recovery modal uses billing.isPro + flag.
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
