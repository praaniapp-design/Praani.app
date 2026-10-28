/**
 * Consent choices from the Trust centre (DPDP-style: specific, withdrawable at any time).
 * Stored on this phone. Read synchronously on web so senders can check before any network call.
 */
export type ConsentId = 'sync' | 'reminders' | 'errors'
export type Consents = Record<ConsentId, boolean> & { at: number | null }

export const CONSENT_KEY = 'praani.consent.v1'
export const DEFAULT_CONSENTS: Consents = { sync: true, reminders: false, errors: true, at: null }

type KV = { getItem(k: string): string | null; setItem(k: string, v: string): void }
function store(): KV | null {
  try {
    // eslint-disable-next-line no-undef
    const g = globalThis as unknown as { localStorage?: KV }
    return g.localStorage ?? null
  } catch {
    return null
  }
}

export function loadConsents(): Consents {
  const raw = store()?.getItem(CONSENT_KEY)
  if (!raw) return { ...DEFAULT_CONSENTS }
  try {
    return { ...DEFAULT_CONSENTS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_CONSENTS }
  }
}

export function setConsent(id: ConsentId, on: boolean, now = Date.now()): Consents {
  const next = { ...loadConsents(), [id]: on, at: now }
  store()?.setItem(CONSENT_KEY, JSON.stringify(next))
  return next
}

export const hasConsent = (id: ConsentId): boolean => loadConsents()[id]
