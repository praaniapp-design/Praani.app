import type {
  MeditoBackgroundSound,
  MeditoFavoriteItem,
  MeditoHome,
  MeditoPack,
  MeditoTrack,
  MeditoTrackSearchResult,
} from '../../types/medito'
import { getMeditoConfig } from './meditoConfig'
import {
  getMeditoAccessToken,
  invalidateMeditoSession,
  refreshMeditoAccessToken,
} from './meditoAuth'
import { normalizePackListResponse } from './meditoNormalize'

export { normalizePackListResponse } from './meditoNormalize'

function optionalString(value: unknown): string | null {
  if (value == null) {
    return null
  }
  return String(value)
}

function parseTrack(json: Record<string, unknown>): MeditoTrack {
  const audioRaw = Array.isArray(json.audio) ? json.audio : []
  return {
    id: String(json.id),
    title: String(json.title ?? ''),
    subtitle: optionalString(json.subtitle),
    description: String(json.description ?? ''),
    coverUrl: String(json.coverUrl ?? ''),
    isPublished: Boolean(json.isPublished ?? true),
    isLiked: Boolean(json.isLiked ?? false),
    hasBackgroundSound: Boolean(json.hasBackgroundSound ?? false),
    artist: json.artist
      ? {
          name: String((json.artist as Record<string, unknown>).name ?? ''),
          path: String((json.artist as Record<string, unknown>).path ?? ''),
        }
      : null,
    audio: audioRaw.map((a) => {
      const audio = a as Record<string, unknown>
      const files = (Array.isArray(audio.files) ? audio.files : []).map((f) => {
        const file = f as Record<string, unknown>
        return {
          id: String(file.id),
          path: String(file.path ?? ''),
          duration: Number(file.duration ?? 0),
        }
      })
      return {
        guideName: optionalString(audio.guideName),
        files,
      }
    }),
  }
}

function parsePack(json: Record<string, unknown>): MeditoPack {
  const itemsRaw = Array.isArray(json.items) ? json.items : []
  return {
    id: String(json.id),
    title: String(json.title ?? ''),
    subtitle: optionalString(json.subtitle),
    coverUrl: optionalString(json.coverUrl),
    path: optionalString(json.path),
    description: optionalString(json.description),
    isPublished: Boolean(json.isPublished ?? true),
    items: itemsRaw.map((item) => {
      const i = item as Record<string, unknown>
      return {
        type: String(i.type ?? ''),
        id: String(i.id ?? ''),
        title: String(i.title ?? ''),
        subtitle: optionalString(i.subtitle),
        coverUrl: optionalString(i.coverUrl),
        path:
          typeof i.path === 'string' && i.path.length > 0 && i.path !== 'undefined' ? i.path : '',
        isCompleted: i.isCompleted as boolean | undefined,
      }
    }),
  }
}

function parseHome(json: Record<string, unknown>): MeditoHome {
  const shortcutsRaw = (json.shortcuts as unknown[]) ?? []
  const carouselRaw = (json.carousel as unknown[]) ?? []
  const quoteRaw = json.todayQuote as Record<string, unknown> | null | undefined

  return {
    greeting: (json.greeting as string) ?? null,
    shortcuts: shortcutsRaw.map((s) => {
      const sc = s as Record<string, unknown>
      return {
        id: (sc.id as string) ?? null,
        type: (sc.type as string) ?? null,
        title: (sc.title as string) ?? null,
        path: (sc.path as string) ?? null,
        icon: (sc.icon as string) ?? null,
        isHighlighted: Boolean(sc.isHighlighted ?? false),
      }
    }),
    carousel: carouselRaw.map((c) => {
      const car = c as Record<string, unknown>
      return {
        id: String(car.id),
        title: String(car.title),
        subtitle: String(car.subtitle ?? ''),
        coverUrl: String(car.coverUrl ?? ''),
        path: (car.path as string) ?? null,
        type: (car.type as string) ?? null,
      }
    }),
    todayQuote: quoteRaw
      ? {
          id: String(quoteRaw.id),
          quote: String(quoteRaw.quote),
          author: String(quoteRaw.author),
        }
      : null,
  }
}

async function meditoFetch(
  path: string,
  options: RequestInit = {},
  retried = false
): Promise<Record<string, unknown>> {
  const { contentBaseUrl } = getMeditoConfig()
  const token = await getMeditoAccessToken()
  const url = path.startsWith('http') ? path : `${contentBaseUrl}${path.replace(/^\//, '')}`

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers as Record<string, string>),
    },
  })

  if (response.status === 401 && !retried) {
    await invalidateMeditoSession()
    await refreshMeditoAccessToken()
    return meditoFetch(path, options, true)
  }

  if (!response.ok) {
    throw new Error(`Listen library error (${response.status}): ${path}`)
  }

  const text = await response.text()
  if (!text) {
    return {}
  }
  const decoded = JSON.parse(text)
  if (Array.isArray(decoded)) {
    return { results: decoded }
  }
  return decoded as Record<string, unknown>
}

export async function fetchMeditoHome(): Promise<MeditoHome> {
  const data = await meditoFetch('home')
  return parseHome(data)
}

export async function fetchMeditoPacks(): Promise<MeditoPack[]> {
  const data = await meditoFetch('packs')
  const list = normalizePackListResponse(data)
  return list.map((p) => parsePack(p as Record<string, unknown>))
}

export async function fetchMeditoPack(packId: string): Promise<MeditoPack> {
  const data = await meditoFetch(`packs/${packId}`)
  return parsePack(data)
}

export async function fetchMeditoTrack(trackId: string): Promise<MeditoTrack> {
  const data = await meditoFetch(`tracks/${trackId}`)
  return parseTrack(data)
}

export async function fetchMeditoBackgroundSounds(): Promise<MeditoBackgroundSound[]> {
  const data = await meditoFetch('backgroundsounds')
  const results = (data.results as unknown[]) ?? []
  const sounds: MeditoBackgroundSound[] = [{ id: '0', title: 'None', path: '', duration: 0 }]
  for (const item of results) {
    if (!item || typeof item !== 'object') {
      continue
    }
    const s = item as Record<string, unknown>
    sounds.push({
      id: String(s.id),
      title: String(s.title),
      path: String(s.path ?? ''),
      duration: Number(s.duration ?? 0),
    })
  }
  return sounds
}

export async function fetchMeditoFavoritesFromServer(): Promise<MeditoFavoriteItem[]> {
  try {
    const data = await meditoFetch('favorites')
    const results = (data.results as unknown[]) ?? []
    return results.map((row) => {
      const r = row as Record<string, unknown>
      const type = String(r.type ?? 'track')
      return {
        id: String(r.id),
        title: String(r.title ?? ''),
        subtitle: (r.subtitle as string) ?? null,
        coverUrl: (r.coverUrl as string) ?? null,
        type: type.includes('pack') ? 'pack' : 'track',
        path: (r.path as string) ?? undefined,
        timestamp: Number(r.timestamp ?? Date.now()),
      }
    })
  } catch {
    return []
  }
}

export async function syncMeditoFavoritesToServer(items: MeditoFavoriteItem[]): Promise<void> {
  const payload = items
    .filter((f) => f.type === 'track' || f.type === 'pack')
    .map((f) => ({
      id: f.id,
      title: f.title,
      subtitle: f.subtitle ?? '',
      path: f.path ?? '',
      type: f.type,
      timestamp: f.timestamp,
    }))
  if (payload.length === 0) {
    return
  }
  await meditoFetch('favorites', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function searchMeditoTracks(query: string): Promise<MeditoTrackSearchResult[]> {
  const data = await meditoFetch('search/tracks', {
    method: 'POST',
    body: JSON.stringify({ query }),
  })
  const results = (data.results as unknown[]) ?? (data.data as unknown[]) ?? []
  return results.map((item) => {
    const t = item as Record<string, unknown>
    return {
      id: String(t.id),
      title: String(t.title),
      subtitle: String(t.subtitle ?? ''),
      description: String(t.description ?? ''),
      coverUrl: String(t.coverUrl ?? ''),
      path: String(t.path ?? ''),
    }
  })
}
