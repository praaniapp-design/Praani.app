import bundledCatalog from '../../data/listen-essentials.json'
import type {
  ListenEssentialAmbient,
  ListenEssentialSession,
  ListenEssentialsCatalog,
} from '../../types/listenEssentials'
import { getListenCatalogUrl } from './listenConfig'
import { resolveListenMediaUrl } from './resolveListenMediaUrl'

const bundled = bundledCatalog as ListenEssentialsCatalog

let cachedCatalog: ListenEssentialsCatalog | null = null
let fetchPromise: Promise<ListenEssentialsCatalog> | null = null

/**
 * Only keep HTTPS media that is not on the dead Heylinda CDN.
 * Relative paths resolve against EXPO_PUBLIC_LISTEN_CDN_URL (often heylinda) and fail at play time.
 */
export function isPlayableEssentialsAudioUrl(url: string | null | undefined): boolean {
  const u = (url ?? '').trim()
  if (!/^https:\/\//i.test(u)) {
    return false
  }
  if (/cdn\.heylinda\.com/i.test(u)) {
    return false
  }
  return true
}

function normalizeCatalog(raw: ListenEssentialsCatalog): ListenEssentialsCatalog {
  const sessions = raw.sessions
    .map((s: ListenEssentialSession) => ({
      ...s,
      coverUrl: resolveListenMediaUrl(s.coverUrl),
      audioUrl: resolveListenMediaUrl(s.audioUrl),
    }))
    .filter((s) => isPlayableEssentialsAudioUrl(s.audioUrl))

  const ambient = raw.ambient
    .map((a: ListenEssentialAmbient) => ({
      ...a,
      audioUrl: resolveListenMediaUrl(a.audioUrl),
    }))
    .filter((a) => isPlayableEssentialsAudioUrl(a.audioUrl))

  const present = new Set(sessions.map((s) => s.category))
  const categories = (raw.categories ?? []).filter((c) => present.has(c))

  return {
    ...raw,
    categories: categories.length > 0 ? categories : Array.from(present),
    sessions,
    ambient,
  }
}

async function fetchRemoteCatalog(): Promise<ListenEssentialsCatalog | null> {
  try {
    const response = await fetch(getListenCatalogUrl(), {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) {
      return null
    }
    const json = (await response.json()) as ListenEssentialsCatalog
    if (!json?.sessions?.length) {
      return null
    }
    return json
  } catch {
    return null
  }
}

export function getBundledEssentialsCatalog(): ListenEssentialsCatalog {
  return normalizeCatalog(bundled)
}

export async function loadListenEssentialsCatalog(): Promise<ListenEssentialsCatalog> {
  if (cachedCatalog) {
    return cachedCatalog
  }
  if (!fetchPromise) {
    fetchPromise = (async () => {
      const remote = await fetchRemoteCatalog()
      const fromRemote = remote ? normalizeCatalog(remote) : null
      // Prefer remote only when it still has playable sessions; else bundled Medito URLs.
      cachedCatalog =
        fromRemote && fromRemote.sessions.length > 0 ? fromRemote : normalizeCatalog(bundled)
      return cachedCatalog
    })()
  }
  return fetchPromise
}

export function getEssentialSessionById(
  catalog: ListenEssentialsCatalog,
  sessionId: string
): ListenEssentialsCatalog['sessions'][number] | undefined {
  return catalog.sessions.find((s: ListenEssentialSession) => s.id === sessionId)
}

export type ListenQuickIntent = 'calm' | 'focus' | 'sleep'

const QUICK_ENTRY_SESSION_IDS: Record<ListenQuickIntent, string> = {
  calm: 'essential-breathing-6',
  focus: 'essential-breathing-6',
  sleep: 'essential-complete-19',
}

/** Bundled essentials track for Calm / Focus / Sleep quick-entry cards. */
export function getQuickEntrySession(
  catalog: ListenEssentialsCatalog,
  intent: ListenQuickIntent
): ListenEssentialSession | undefined {
  return getEssentialSessionById(catalog, QUICK_ENTRY_SESSION_IDS[intent])
}

export function invalidateEssentialsCache(): void {
  cachedCatalog = null
  fetchPromise = null
}
