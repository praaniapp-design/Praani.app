/**
 * Client-side Google identity checks. Username minting lives on the server
 * (supabase/functions/_shared/googleMember.ts) so the format stays one place
 * for inserts. This module only decides "is this the Google session?" and
 * builds the OAuth return URL the button must use.
 */

type Identity = { provider?: string }

export type AuthUserLike = {
  id?: string
  email?: string | null
  is_anonymous?: boolean
  app_metadata?: { provider?: string } | null
  identities?: Identity[] | null
}

/** Where Google should return. Leading slash, same origin. */
export const GoogleReturn = {
  signIn: '/signin',
  membership: '/membership',
  claim: '/membership/headphones',
} as const

/** Server-minted placeholder. Never show it as a mobile number. */
export function isGoogleMemberUsername(username: string | null | undefined): boolean {
  return typeof username === 'string' && /^g[a-z0-9]{23}$/.test(username)
}

export function isGoogleAuthUser(user: AuthUserLike | null | undefined): boolean {
  if (!user || user.is_anonymous) return false
  if (String(user.app_metadata?.provider ?? '') === 'google') return true
  return (user.identities ?? []).some((identity) => identity?.provider === 'google')
}

export function authEmailOf(user: AuthUserLike | null | undefined): string | null {
  const email = String(user?.email ?? '')
    .trim()
    .toLowerCase()
  if (!email || !email.includes('@') || email.endsWith('@members.local')) return null
  return email
}

/** `window.location.origin` + return path, as Supabase redirectTo. */
export function googleOAuthRedirect(origin: string, returnPath: string): string {
  const path = returnPath.startsWith('/') ? returnPath : `/${returnPath}`
  return `${origin.replace(/\/$/, '')}${path}`
}

export function oauthCallbackPending(): boolean {
  if (typeof window === 'undefined') return false
  const url = window.location.href
  return /[?&#]code=/.test(url) || /access_token=/.test(url)
}
