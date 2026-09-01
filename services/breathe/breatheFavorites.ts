import AsyncStorage from '@react-native-async-storage/async-storage'
import { getTechniqueByIdRaw } from '../../data/breathingTechniques'

const STORAGE_KEY = '@breathe/favorites'

export type BreatheFavoriteItem = {
  id: string
  name: string
  subtitle: string
  timingLabel: string
  timestamp: number
}

const DEFAULT_IDS = ['box', 'physiological-sigh']

async function readAll(): Promise<BreatheFavoriteItem[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return []
  }
  try {
    const parsed = JSON.parse(raw) as BreatheFavoriteItem[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

async function writeAll(items: BreatheFavoriteItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

async function seedDefaults(): Promise<BreatheFavoriteItem[]> {
  const now = Date.now()
  const defaults: BreatheFavoriteItem[] = DEFAULT_IDS.map((id, i) => {
    const t = getTechniqueByIdRaw(id)!
    return {
      id: t.id,
      name: t.name,
      subtitle: t.benefit,
      timingLabel: t.timingLabel,
      timestamp: now - i,
    }
  })
  await writeAll(defaults)
  return defaults
}

export async function getBreatheFavorites(): Promise<BreatheFavoriteItem[]> {
  let items = await readAll()
  if (items.length === 0) {
    items = await seedDefaults()
  }
  return items.sort((a, b) => b.timestamp - a.timestamp)
}

export async function isBreatheFavorite(id: string): Promise<boolean> {
  const items = await readAll()
  return items.some((f) => f.id === id)
}

export async function toggleBreatheFavorite(
  item: Omit<BreatheFavoriteItem, 'timestamp'> & { timestamp?: number }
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
  return true
}
