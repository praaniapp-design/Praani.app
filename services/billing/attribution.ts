/**
 * First-touch attribution: utm_*, referrer host and landing path, saved once on the first open of this
 * install and sent with the lead. No third-party tracker; nothing leaves the phone until a lead is saved.
 */
export const ATTR_KEY = 'praani.attribution.v1'

export interface Attribution {
  utm: { source?: string; medium?: string; campaign?: string }
  referrer?: string
  landingPath?: string
  at: number
}

type KV = { getItem(k: string): string | null; setItem(k: string, v: string): void }
function kv(): KV | null {
  try {
    // eslint-disable-next-line no-undef
    return (globalThis as unknown as { localStorage?: KV }).localStorage ?? null
  } catch {
    return null
  }
}

export function parseAttribution(
  search: string,
  referrer: string,
  path: string,
  now = Date.now()
): Attribution {
  const q = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const pick = (k: string) => (q.get(k) || '').trim().slice(0, 120) || undefined
  let ref: string | undefined
  try {
    ref = referrer ? new URL(referrer).host.slice(0, 120) : undefined
  } catch {
    ref = undefined
  }
  return {
    utm: {
      source: pick('utm_source') ?? pick('ref') ?? pick('src'),
      medium: pick('utm_medium'),
      campaign: pick('utm_campaign'),
    },
    referrer: ref,
    landingPath: (path || '/').slice(0, 200),
    at: now,
  }
}

/** Call once at boot (web). Keeps the first touch; later visits never overwrite it. */
export function captureFirstTouch(): void {
  const s = kv()
  if (!s || typeof window === 'undefined' || !window.location) return
  if (s.getItem(ATTR_KEY)) return
  const a = parseAttribution(
    window.location.search || '',
    typeof document !== 'undefined' ? document.referrer || '' : '',
    window.location.pathname
  )
  s.setItem(ATTR_KEY, JSON.stringify(a))
}

export function loadAttribution(): Attribution | null {
  try {
    const raw = kv()?.getItem(ATTR_KEY)
    return raw ? (JSON.parse(raw) as Attribution) : null
  } catch {
    return null
  }
}
