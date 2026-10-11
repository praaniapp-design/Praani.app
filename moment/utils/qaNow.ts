/**
 * QA/screenshot hook (web only): ?at=HH:MM and optional &day=YYYY-MM-DD pin the clock for routing.
 * The pin survives in-app navigation (welcome replaces the URL) via sessionStorage; ?at=off clears it.
 */
const KEY = 'praani.qaNow'
export function qaNow(): Date | undefined {
  if (typeof window === 'undefined' || !window.location) {
    return undefined
  }
  let q = window.location.search
  try {
    if (/[?&]at=off/.test(q)) {
      window.sessionStorage.removeItem(KEY)
      return undefined
    }
    if (/[?&](at|day)=/.test(q)) {
      window.sessionStorage.setItem(KEY, q)
    } else {
      q = window.sessionStorage.getItem(KEY) ?? q
    }
  } catch {
    /* storage blocked */
  }
  const t = /[?&]at=(\d{1,2}):(\d{2})/.exec(q)
  const d = /[?&]day=(\d{4})-(\d{2})-(\d{2})/.exec(q)
  if (!t && !d) {
    return undefined
  }
  const out = d ? new Date(+d[1], +d[2] - 1, +d[3], 12, 0, 0, 0) : new Date()
  if (t) {
    out.setHours(+t[1], +t[2], 0, 0)
  }
  return out
}

// Capture a QA pin from the very first URL, before welcome/onboarding replaces it.
qaNow()
