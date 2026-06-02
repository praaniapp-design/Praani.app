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

function normalizeCatalog(raw: ListenEssentialsCatalog): ListenEssentialsCatalog {
  return {
    ...raw,
    sessions: raw.sessions.map((s: ListenEssentialSession) => ({
      ...s,
      coverUrl: resolveListenMediaUrl(s.coverUrl),
      audioUrl: resolveListenMediaUrl(s.audioUrl),
    })),
    ambient: raw.ambient.map((a: ListenEssentialAmbient) => ({
      ...a,
      audioUrl: resolveListenMediaUrl(a.audioUrl),
    })),
  }
}

async function fetchRemoteCatalog(): Promise<ListenEssentialsCatalog | null> {
  try {
    const response = await fetch(getListenCatalogUrl(), {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) return null
    const json = (await response.json()) as ListenEssentialsCatalog
    if (!json?.sessions?.length) return null
    return json
  } catch {
    return null
  }
}

export function getBundledEssentialsCatalog(): ListenEssentialsCatalog {
  return normalizeCatalog(bundled)
}

export async function loadListenEssentialsCatalog(): Promise<ListenEssentialsCatalog> {
  if (cachedCatalog) return cachedCatalog
  if (!fetchPromise) {
    fetchPromise = (async () => {
      const remote = await fetchRemoteCatalog()
      const catalog = remote ?? bundled
      cachedCatalog = normalizeCatalog(catalog)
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

export function invalidateEssentialsCache(): void {
  cachedCatalog = null
  fetchPromise = null
}
