import AsyncStorage from '@react-native-async-storage/async-storage'
import type { MeditoFavoriteItem } from '../../types/medito'
import type { ListenEssentialSession } from '../../types/listenEssentials'
import { fetchMeditoFavoritesFromServer, syncMeditoFavoritesToServer } from './meditoApi'
import { getBundledEssentialsCatalog } from '../listen/listenEssentialsLoader'
import { favoriteFromEssentialsSession } from '../listen/playEssentialsSession'

const STORAGE_KEY = '@medito/favorites'

const DEFAULT_BREATHE: MeditoFavoriteItem = {
  id: 'local-breathe',
  title: 'Breathe',
  subtitle: 'Guided breathing',
  localImageKey: 'breathe',
  type: 'breathe',
  path: 'BreathingScreen',
  timestamp: 0,
}

async function readAll(): Promise<MeditoFavoriteItem[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return []
  }
  try {
    const parsed = JSON.parse(raw) as MeditoFavoriteItem[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

async function writeAll(items: MeditoFavoriteItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export async function getMeditoFavorites(): Promise<MeditoFavoriteItem[]> {
  let items = await readAll()
  if (items.length === 0) {
    items = await seedDefaultFavorites()
  }
  return items.sort((a, b) => b.timestamp - a.timestamp)
}

async function seedDefaultFavorites(): Promise<MeditoFavoriteItem[]> {
  const catalog = getBundledEssentialsCatalog()
  const defaults: MeditoFavoriteItem[] = [{ ...DEFAULT_BREATHE, timestamp: Date.now() }]

  const freeSessions = catalog.sessions.filter((s: ListenEssentialSession) => s.isFree).slice(0, 2)
  for (const [i, session] of freeSessions.entries()) {
    defaults.unshift({
      ...favoriteFromEssentialsSession(session),
      timestamp: Date.now() - (i + 1),
    })
  }

  await writeAll(defaults)
  return defaults
}

export async function isMeditoFavorite(id: string): Promise<boolean> {
  const items = await readAll()
  return items.some((f) => f.id === id)
}

export async function toggleMeditoFavorite(
  item: Omit<MeditoFavoriteItem, 'timestamp'> & { timestamp?: number }
): Promise<boolean> {
  const items = await readAll()
  const idx = items.findIndex((f) => f.id === item.id)
  if (idx >= 0) {
    items.splice(idx, 1)
    await writeAll(items)
    return false
  }
  items.unshift({
    ...item,
    timestamp: item.timestamp ?? Date.now(),
  })
  await writeAll(items)
  void syncMeditoFavoritesToServer(items).catch(() => {})
  return true
}

export { fetchMeditoFavoritesFromServer as loadFavoritesFromServer }

export function favoriteFromCarouselItem(item: {
  id: string
  title: string
  subtitle: string
  coverUrl: string
  path: string | null
  type: string | null
}): Omit<MeditoFavoriteItem, 'timestamp'> {
  const isPack = (item.type ?? '').toLowerCase().includes('pack')
  return {
    id: item.id,
    title: item.title,
    subtitle: item.subtitle,
    coverUrl: item.coverUrl,
    type: isPack ? 'pack' : 'track',
    path: item.path ?? undefined,
  }
}

export function favoriteFromPack(pack: {
  id: string
  title: string
  subtitle: string | null
  coverUrl: string | null
  path: string | null
}): Omit<MeditoFavoriteItem, 'timestamp'> {
  return {
    id: pack.id,
    title: pack.title,
    subtitle: pack.subtitle,
    coverUrl: pack.coverUrl,
    type: 'pack',
    path: pack.path ?? `/packs/${pack.id}`,
  }
}
