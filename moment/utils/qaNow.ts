/** QA/screenshot hook (web only): ?at=HH:MM and optional &day=YYYY-MM-DD pin the clock for routing. */
export function qaNow(): Date | undefined {
  if (typeof window === 'undefined' || !window.location) return undefined
  const q = window.location.search
  const t = /[?&]at=(\d{1,2}):(\d{2})/.exec(q)
  const d = /[?&]day=(\d{4})-(\d{2})-(\d{2})/.exec(q)
  if (!t && !d) return undefined
  const out = d ? new Date(+d[1], +d[2] - 1, +d[3], 12, 0, 0, 0) : new Date()
  if (t) out.setHours(+t[1], +t[2], 0, 0)
  return out
}
