/**
 * Google OAuth return handling.
 *
 * When Google sends someone back to Praani the URL carries the result
 * (`#access_token=…` for the implicit flow, `?code=…` for PKCE, or `error=…`).
 * Supabase turns that into a session during client initialisation, which needs
 * a network round-trip (`/auth/v1/user`). On a slow or filtered network that
 * call can fail or take several seconds. Before this module, billing bootstrap
 * waited ~400 ms and then started a guest (anonymous) session, so a slow Google
 * return "fell back" to looking signed out.
 *
 * This module:
 *  - reads the callback once, at module load, before navigation can touch the URL;
 *  - waits (seconds, with retries) for the real session;
 *  - never starts a guest session while a return is in progress;
 *  - publishes a small status so sign-in screens can show "Finishing sign-in…"
 *    and, if it really failed, a clear "Continue with Google" retry.
 */
import type { Session, SupabaseClient } from '@supabase/supabase-js'

export type OAuthCallback =
  | { kind: 'implicit'; accessToken: string; refreshToken: string }
  | { kind: 'pkce'; code: string }
  | { kind: 'error'; description: string }

export type OAuthReturnStatus = 'idle' | 'pending' | 'done' | 'failed'

export const OAUTH_RETURN_TIMEOUT_MS = 15000

function paramsOf(href: string): URLSearchParams {
  const out = new URLSearchParams()
  try {
    const url = new URL(href)
    url.searchParams.forEach((v, k) => out.set(k, v))
    const hash = url.hash.replace(/^#/, '')
    if (hash) new URLSearchParams(hash).forEach((v, k) => out.set(k, v))
  } catch {
    /* not a URL */
  }
  return out
}

/** What the OAuth provider put in the URL, if anything. */
export function parseOAuthCallback(href: string): OAuthCallback | null {
  const p = paramsOf(href)
  if (p.has('error_description') || p.has('error_code')) {
    return { kind: 'error', description: p.get('error_description') || p.get('error') || 'error' }
  }
  const accessToken = p.get('access_token')
  const refreshToken = p.get('refresh_token')
  if (accessToken && refreshToken) {
    return { kind: 'implicit', accessToken, refreshToken }
  }
  const code = p.get('code')
  if (code) return { kind: 'pkce', code }
  return null
}

/** Strip OAuth params (and only those) from the address bar, keeping path and other params. */
export function urlWithoutOAuthParams(href: string): string {
  const drop = [
    'access_token',
    'refresh_token',
    'expires_at',
    'expires_in',
    'token_type',
    'provider_token',
    'provider_refresh_token',
    'code',
    'error',
    'error_code',
    'error_description',
  ]
  try {
    const url = new URL(href)
    drop.forEach((k) => url.searchParams.delete(k))
    const hash = new URLSearchParams(url.hash.replace(/^#/, ''))
    const hadOAuthHash = drop.some((k) => hash.has(k))
    if (hadOAuthHash) {
      drop.forEach((k) => hash.delete(k))
      hash.delete('type')
      hash.delete('sb')
      const rest = hash.toString()
      url.hash = rest ? `#${rest}` : ''
    }
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return href
  }
}

// ── status store (tiny, framework-free) ─────────────────────────────────────
let initialCallback: OAuthCallback | null = null
let status: OAuthReturnStatus = 'idle'
let failure: string | null = null
const listeners = new Set<() => void>()

function emit(): void {
  listeners.forEach((l) => {
    try {
      l()
    } catch {
      /* ignore */
    }
  })
}

function setStatus(next: OAuthReturnStatus, message: string | null = null): void {
  status = next
  failure = message
  emit()
}

export function getOAuthReturnState(): { status: OAuthReturnStatus; error: string | null } {
  return { status, error: failure }
}

export function subscribeOAuthReturn(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The callback seen when the page loaded (survives later URL rewrites). */
export function initialOAuthCallback(): OAuthCallback | null {
  return initialCallback
}

/** True while a Google return is still being turned into a session. */
export function oauthReturnInProgress(): boolean {
  return status === 'pending'
}

/** A new “Continue with Google” tap clears the previous failure. */
export function resetOAuthReturn(): void {
  initialCallback = null
  setStatus('idle')
}

/** Read the callback before React Navigation or onboarding can rewrite the URL. */
export function captureOAuthCallback(href?: string): OAuthCallback | null {
  const source = href ?? (typeof window !== 'undefined' ? window.location?.href : undefined)
  if (!source) return null
  const cb = parseOAuthCallback(source)
  if (cb) {
    initialCallback = cb
    if (status === 'idle') setStatus('pending')
  }
  return cb
}

function isRealSession(session: Session | null | undefined): session is Session {
  return Boolean(session?.user && !session.user.is_anonymous)
}

type Sleep = (ms: number) => Promise<void>
const defaultSleep: Sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
type Now = () => number

let inflight: Promise<Session | null> | null = null

/**
 * Wait for the Google session. Resolves with the session, or null when there was
 * no callback or it failed. Never signs in anonymously.
 */
export function waitForOAuthSession(
  supabase: SupabaseClient,
  opts: { timeoutMs?: number; sleep?: Sleep; now?: Now; callback?: OAuthCallback | null } = {}
): Promise<Session | null> {
  const callback = opts.callback !== undefined ? opts.callback : initialCallback
  if (!callback) return Promise.resolve(null)
  if (inflight) return inflight
  const timeoutMs = opts.timeoutMs ?? OAUTH_RETURN_TIMEOUT_MS
  const sleep = opts.sleep ?? defaultSleep
  const now = opts.now ?? Date.now
  if (status !== 'pending') setStatus('pending')

  inflight = (async () => {
    const started = now()
    let delay = 400
    let lastError: string | null = callback.kind === 'error' ? callback.description : null
    let attempt = 0
    try {
      while (true) {
        attempt += 1
        // getSession waits for Supabase's own URL detection to finish.
        try {
          const { data } = await supabase.auth.getSession()
          if (isRealSession(data.session)) {
            setStatus('done')
            return data.session
          }
        } catch (e) {
          lastError = e instanceof Error ? e.message : String(e)
        }
        if (callback.kind === 'error') break
        // Supabase's own attempt did not produce a session (often a slow /user call).
        // Retry with the tokens we captured.
        if (attempt > 1) {
          try {
            if (callback.kind === 'implicit') {
              const { data, error } = await supabase.auth.setSession({
                access_token: callback.accessToken,
                refresh_token: callback.refreshToken,
              })
              if (error) lastError = error.message
              if (isRealSession(data?.session)) {
                setStatus('done')
                return data.session
              }
            } else if (callback.kind === 'pkce') {
              const { data, error } = await supabase.auth.exchangeCodeForSession(callback.code)
              if (error) {
                lastError = error.message
                // Verifier lives on the other origin / was cleared: retrying cannot help.
                if (/verifier/i.test(error.message)) break
              }
              if (isRealSession(data?.session)) {
                setStatus('done')
                return data.session
              }
            }
          } catch (e) {
            lastError = e instanceof Error ? e.message : String(e)
          }
        }
        if (now() - started + delay > timeoutMs) break
        await sleep(delay)
        delay = Math.min(delay * 2, 3000)
      }
      setStatus('failed', lastError || 'Sign-in did not finish.')
      return null
    } finally {
      inflight = null
      // Do not leave tokens or a dead code in the address bar.
      try {
        if (typeof window !== 'undefined' && window.history?.replaceState) {
          const clean = urlWithoutOAuthParams(window.location.href)
          const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
          if (clean !== current) window.history.replaceState(window.history.state, '', clean)
        }
      } catch {
        /* ignore */
      }
    }
  })()
  return inflight
}

/** For tests. */
export function __resetOAuthReturnForTests(): void {
  initialCallback = null
  status = 'idle'
  failure = null
  inflight = null
  listeners.clear()
}

captureOAuthCallback()
