import type { SupabaseClient } from '@supabase/supabase-js'
import { ProductCopy } from '../../constants/ProductCopy'
import { getSupabase } from '../billing/supabase'
import { googleOAuthRedirect } from './googleIdentity'

/**
 * Continue with Google.
 * redirectTo is this origin plus the screen to reopen (sign-in, membership, or claim).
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
