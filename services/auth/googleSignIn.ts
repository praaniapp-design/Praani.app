import type { SupabaseClient } from '@supabase/supabase-js'
import { ProductCopy } from '../../constants/ProductCopy'
import { getSupabase } from '../billing/supabase'
import { googleOAuthRedirect } from './googleIdentity'
import { resetOAuthReturn } from './oauthReturn'
import { peekMembershipReturn } from '../../utils/membershipReturn'

/** Production is served on both hosts; the Google round trip must stay on one. */
export const CANONICAL_ORIGIN = 'https://praani.app'
const ALIAS_HOSTS = new Set(['www.praani.app'])

/** www.praani.app → https://praani.app. Any other origin (previews, localhost) is unchanged. */
export function canonicalOrigin(origin: string): string {
  try {
    const url = new URL(origin)
    if (ALIAS_HOSTS.has(url.hostname.toLowerCase())) return CANONICAL_ORIGIN
    return url.origin
  } catch {
    return origin.replace(/\/$/, '')
  }
}

/**
 * When someone is on the www alias, move them to the canonical origin first and
 * continue Google there. Google's result and the session must land on the
 * origin that started it (local storage is per origin), so we hop before the
 * OAuth call instead of only rewriting redirectTo.
 */
export function canonicalHopUrl(
  origin: string,
  returnPath: string,
  plan: 'corporate' | 'other' | null
): string | null {
  const canonical = canonicalOrigin(origin)
  if (canonical === origin.replace(/\/$/, '')) return null
  const path = returnPath.startsWith('/') ? returnPath : `/${returnPath}`
  const params = new URLSearchParams({ google: 'continue' })
  if (plan) params.set('plan', plan)
  return `${canonical}${path}?${params.toString()}`
}

/**
 * Continue with Google.
 * redirectTo is this (canonical) origin plus the screen to reopen (sign-in, membership, or claim).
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
  const hop = canonicalHopUrl(window.location.origin, path, peekMembershipReturn()?.plan ?? null)
  if (hop) {
    window.location.assign(hop)
    return
  }
  resetOAuthReturn()
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: googleRedirectTo(window.location.origin, path),
    },
  })
  if (error) {
    throw new Error(error.message || ProductCopy.google.unavailable)
  }
}

/** Same string the OAuth call builds. Exported for tests. */
export function googleRedirectTo(origin: string, returnPath: string): string {
  const path = returnPath.startsWith('/') ? returnPath : `/${returnPath}`
  return googleOAuthRedirect(canonicalOrigin(origin), path)
}

export async function sessionUser(supabase: SupabaseClient) {
  const { data } = await supabase.auth.getSession()
  return data.session?.user ?? null
}
