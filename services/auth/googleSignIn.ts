import type { SupabaseClient } from '@supabase/supabase-js'
import { ProductCopy } from '../../constants/ProductCopy'
import { getSupabase } from '../billing/supabase'
import { googleOAuthRedirect } from './googleIdentity'

/**
 * Exchange a Google Identity Services ID token for a Supabase session without
 * leaving praani.app (avoids the .supabase.co redirect screen).
 */
export async function signInWithGoogleIdToken(token: string, rawNonce: string): Promise<void> {
  const supabase = getSupabase()
  if (!supabase) {
    throw new Error(ProductCopy.google.unavailable)
  }
  const cleanToken = String(token ?? '').trim()
  const cleanNonce = String(rawNonce ?? '').trim()
  if (!cleanToken || !cleanNonce) {
    throw new Error(ProductCopy.google.unavailable)
  }
  const { error } = await supabase.auth.signInWithIdToken({
    provider: 'google',
    token: cleanToken,
    nonce: cleanNonce,
  })
  if (error) {
    throw new Error(error.message || ProductCopy.google.unavailable)
  }
}

/**
 * Fallback OAuth redirect flow when GIS client ID is not configured or GIS script
 * cannot load. redirectTo is this origin plus the screen to reopen.
 */
export async function startGoogleSignIn(returnPath: string): Promise<void> {
  const supabase = getSupabase()
  if (!supabase) {
    throw new Error(ProductCopy.google.unavailable)
  }
  if (typeof window === 'undefined') {
    throw new Error(ProductCopy.google.webOnly)
  }
  const path = returnPath.startsWith('/') ? returnPath : `/${returnPath}`
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin + path,
    },
  })
  if (error) {
    throw new Error(error.message || ProductCopy.google.unavailable)
  }
}

/** Same string the OAuth call builds. Exported for tests. */
export function googleRedirectTo(origin: string, returnPath: string): string {
  const path = returnPath.startsWith('/') ? returnPath : `/${returnPath}`
  return googleOAuthRedirect(origin, path)
}

export async function sessionUser(supabase: SupabaseClient) {
  const { data } = await supabase.auth.getSession()
  return data.session?.user ?? null
}
