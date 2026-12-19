/**
 * Lightweight, privacy-safe crash and error hook.
 *
 * - Switch: EXPO_PUBLIC_ERROR_REPORTING=off turns it off. Default is on, and it still does nothing unless the
 *   app's own backend (Supabase `log-client-error`) is configured. No third-party SDK or key is used.
 * - Catches uncaught errors and unhandled promise rejections (web and native) and sends only what the privacy
 *   summary promises: install id, app version and a short scrubbed message. Never answers, never practice history.
 * - Scrubbing removes emails, long digit runs (phone, OTP, payment refs), URL query strings and tokens.
 * - A different sink (a vendor SDK later) can be plugged in with setErrorSink() without touching callers.
 */
import { reportError } from './reportError'

export type ErrorSink = (message: string, kind: 'crash' | 'unknown') => void

let sink: ErrorSink | null = null
let installed = false
let sent = 0
const MAX_PER_SESSION = 5

export function errorReportingEnabled(
  env: string | undefined = process.env.EXPO_PUBLIC_ERROR_REPORTING
): boolean {
  return (
    String(env ?? 'on')
      .trim()
      .toLowerCase() !== 'off'
  )
}

export function setErrorSink(s: ErrorSink | null): void {
  sink = s
}

/** Remove anything personal-looking from an error message and cap its length. */
export function scrubMessage(raw: unknown): string {
  return String(raw ?? '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]')
    .replace(/([?&#][^\s"']*)/g, '')
    .replace(/\b(?:eyJ[\w-]{10,}|[A-Za-z0-9_-]{32,})\b/g, '[token]')
    .replace(/\d{6,}/g, '[number]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300)
}

export function handleCaught(err: unknown, kind: 'crash' | 'unknown' = 'crash'): void {
  if (!errorReportingEnabled() || sent >= MAX_PER_SESSION) {
    return
  }
  const msg = scrubMessage(err instanceof Error ? err.message : err)
  if (!msg) {
    return
  }
  sent += 1
  if (sink) {
    try {
      sink(msg, kind)
    } catch {
      /* never throw from the hook */
    }
    return
  }
  void reportError({ errorType: kind, message: msg })
}

/** Install once at app start. Safe to call again. */
export function installErrorHook(): void {
  if (installed || !errorReportingEnabled()) {
    return
  }
  installed = true
  try {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('error', (e) =>
        handleCaught((e as ErrorEvent).error ?? (e as ErrorEvent).message)
      )
      window.addEventListener('unhandledrejection', (e) =>
        handleCaught((e as PromiseRejectionEvent).reason, 'unknown')
      )
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const EU = (globalThis as any).ErrorUtils
    if (EU?.getGlobalHandler && EU?.setGlobalHandler) {
      const prev = EU.getGlobalHandler()
      EU.setGlobalHandler((error: unknown, isFatal?: boolean) => {
        handleCaught(error, 'crash')
        prev?.(error, isFatal)
      })
    }
  } catch {
    /* hook must never break startup */
  }
}

/** Test helper. */
export function __resetErrorHookForTests(): void {
  installed = false
  sent = 0
  sink = null
}
