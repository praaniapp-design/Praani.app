const STORAGE_KEY = 'praani.pendingEntry'

const KEEP_PREFIXES = ['/membership', '/join']

function currentEntry(): string | null {
  if (typeof window === 'undefined') {
    return null
  }
  const path = window.location.pathname
  const keep = KEEP_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))
  if (!keep) {
    return null
  }
  return `${path}${window.location.search}`
}

/** Remember a shared membership or kit link before welcome replaces the URL. */
export function capturePendingEntryPath(): void {
  try {
    if (typeof window === 'undefined') {
      return
    }
    const entry = currentEntry()
    if (!entry) {
      // A fresh visit to another deep link wins over an older shared link from this tab.
      const path = window.location.pathname.replace(/\/$/, '')
      if (path && path !== '/') {
        window.sessionStorage.removeItem(STORAGE_KEY)
      }
      return
    }
    window.sessionStorage.setItem(STORAGE_KEY, entry)
  } catch {
    // Private mode can block sessionStorage.
  }
}

export type PendingEntryKind = 'membership' | 'join'

/** Read a stored shared link without consuming it. */
export function peekPendingEntryPath(): string | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    return window.sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/** Welcome copy for an exact /membership or /join visit. */
export function pendingEntryKind(entry: string | null): PendingEntryKind | null {
  if (!entry) {
    return null
  }
  const path = entry.split('?')[0].replace(/\/$/, '') || '/'
  if (path === '/membership') {
    return 'membership'
  }
  if (path === '/join') {
    return 'join'
  }
  return null
}

export function takePendingEntryPath(): string | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY)
    window.sessionStorage.removeItem(STORAGE_KEY)
    return stored
  } catch {
    return null
  }
}

/** The shared link has been honoured (its screen is on screen now): drop it so a later reload of '/' stays on Home. */
export function clearPendingEntryPath(prefix: '/membership' | '/join'): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY)
    if (stored && (stored === prefix || stored.startsWith(prefix))) {
      window.sessionStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    /* ignore */
  }
}

capturePendingEntryPath()
