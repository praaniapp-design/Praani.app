import type { AppDispatch } from '../../redux/store'
import { ProductCopy } from '../../constants/ProductCopy'
import {
  setBootstrapComplete,
  setEntitlements,
  setGoogleMember,
  setInstallId,
  setSyncError,
  setSessionNeedsRecovery,
} from '../../redux/billingSlice'
import { isGoogleAuthUser } from '../auth/googleIdentity'
import {
  captureOAuthCallback,
  initialOAuthCallback,
  oauthReturnInProgress,
  waitForOAuthSession,
} from '../auth/oauthReturn'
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
    // Google return still coming back: wait for it (seconds, with retries) and never
    // start a guest session underneath it — that used to mask a slow Google login.
    const returning =
      oauthReturnInProgress() || Boolean(initialOAuthCallback() ?? captureOAuthCallback())
    if ((!session || session.user?.is_anonymous) && returning) {
      const google = await waitForOAuthSession(supabase)
      if (google) {
        session = google
      } else {
        // Sign-in screen shows a clear “Continue with Google” retry. No guest fallback here.
        const again = await supabase.auth.getSession()
        session = again.data.session
        if (!session) {
          return
        }
      }
    }
    if (!session) {
      const { error } = await supabase.auth.signInAnonymously()
      if (error && !error.message?.toLowerCase().includes('anonymous')) {
        // Could not establish any session — mark for recovery prompt
        dispatch(setSessionNeedsRecovery(true))
        throw new Error(error.message)
      }
    }

    if (session?.user && isGoogleAuthUser(session.user)) {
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

    const snap = await fetchEntitlements(supabase)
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
  let {
    data: { session },
  } = await supabase.auth.getSession()
  if (session && !(session.user?.is_anonymous && oauthReturnInProgress())) {
    return
  }
  if (oauthReturnInProgress()) {
    // A Google return is still landing: use it instead of minting a guest session.
    const google = await waitForOAuthSession(supabase)
    if (google) return
    session = (await supabase.auth.getSession()).data.session
    if (session) return
    throw new Error(ProductCopy.google.notFinished)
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
