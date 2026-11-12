/**
 * Where to put someone back after the Google hop that started on /membership.
 *
 * sessionStorage alone is not enough: private mode, some in-app browsers, and
 * Android returning Google in a different tab can lose it. We keep the same
 * small record in localStorage too, with a short time limit so an old intent
 * never hijacks a later visit.
 */
export type MembershipPlanIntent = 'corporate' | 'other'

export type MembershipReturn = {
  path: '/membership'
  plan: MembershipPlanIntent | null
  at: number
}

export const MEMBERSHIP_RETURN_KEY = 'praani.membershipReturn'
/** Long enough for a slow Google account chooser, short enough not to linger. */
export const MEMBERSHIP_RETURN_TTL_MS = 30 * 60 * 1000

type StoreLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function stores(): StoreLike[] {
  const out: StoreLike[] = []
  if (typeof window === 'undefined') return out
  for (const name of ['sessionStorage', 'localStorage'] as const) {
    try {
      const s = window[name]
      if (s) out.push(s)
    } catch {
      /* blocked */
    }
  }
  return out
}

function isPlan(v: unknown): v is MembershipPlanIntent {
  return v === 'corporate' || v === 'other'
}

export function rememberMembershipReturn(
  plan: MembershipPlanIntent | null,
  now = Date.now()
): void {
  const record: MembershipReturn = { path: '/membership', plan, at: now }
  const raw = JSON.stringify(record)
  stores().forEach((s) => {
    try {
      s.setItem(MEMBERSHIP_RETURN_KEY, raw)
    } catch {
      /* quota / private mode */
    }
  })
}

export function peekMembershipReturn(now = Date.now()): MembershipReturn | null {
  for (const s of stores()) {
    try {
      const raw = s.getItem(MEMBERSHIP_RETURN_KEY)
      if (!raw) continue
      const parsed = JSON.parse(raw) as Partial<MembershipReturn>
      if (parsed?.path !== '/membership' || typeof parsed.at !== 'number') continue
      if (now - parsed.at > MEMBERSHIP_RETURN_TTL_MS || parsed.at > now + 60_000) continue
      return { path: '/membership', plan: isPlan(parsed.plan) ? parsed.plan : null, at: parsed.at }
    } catch {
      /* ignore bad JSON / blocked storage */
    }
  }
  return null
}

export function clearMembershipReturn(): void {
  stores().forEach((s) => {
    try {
      s.removeItem(MEMBERSHIP_RETURN_KEY)
    } catch {
      /* ignore */
    }
  })
}

/**
 * www → apex hand-off. `startGoogleSignIn` on www.praani.app sends people to
 * https://praani.app/membership?google=continue&plan=… so the whole Google round
 * trip happens on one origin. Read and strip those params once, at load.
 */
let continueGoogleRequested = false

export function consumeContinueGoogleParams(): boolean {
  if (typeof window === 'undefined' || !window.location) return false
  try {
    const url = new URL(window.location.href)
    if (url.searchParams.get('google') !== 'continue') return false
    const plan = url.searchParams.get('plan')
    url.searchParams.delete('google')
    url.searchParams.delete('plan')
    if (url.pathname === '/membership' || url.pathname.startsWith('/membership/')) {
      rememberMembershipReturn(isPlan(plan) ? plan : null)
    }
    continueGoogleRequested = true
    window.history?.replaceState?.(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`
    )
    return true
  } catch {
    return false
  }
}

/** One-shot: the sign-in screen should continue straight to Google. */
export function takeContinueGoogleRequest(): boolean {
  const v = continueGoogleRequested
  continueGoogleRequested = false
  return v
}

export function peekContinueGoogleRequest(): boolean {
  return continueGoogleRequested
}

consumeContinueGoogleParams()
