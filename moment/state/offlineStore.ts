/**
 * Offline resets for the commute (web / PWA). Saves a reset's mp3 into the same Cache Storage bucket the
 * service worker reads (workbox-config.js `praani-reset-audio-v1`), so it plays with no connection.
 * Native builds already bundle the audio, so this is web-only and says so on screen.
 */
import { Asset } from 'expo-asset'
import { Platform } from 'react-native'
import { RESET_AUDIO } from '../content/resetAudio'

export const RESET_AUDIO_CACHE = 'praani-reset-audio-v1'

/* global CacheStorage */
function cacheStorage(): CacheStorage | null {
  // eslint-disable-next-line no-undef
  const g = globalThis as { caches?: CacheStorage }
  return Platform.OS === 'web' && g.caches ? g.caches : null
}

export function offlineSupported(): boolean {
  return cacheStorage() !== null
}

function uriFor(id: string): string | null {
  const mod = RESET_AUDIO[id]
  if (mod === undefined) {
    return null
  }
  const a = Asset.fromModule(mod)
  return a.localUri || a.uri || null
}

export async function isSaved(id: string): Promise<boolean> {
  const c = cacheStorage()
  const uri = uriFor(id)
  if (!c || !uri) {
    return false
  }
  return !!(await (await c.open(RESET_AUDIO_CACHE)).match(uri))
}

export async function savedIds(ids: readonly string[]): Promise<Set<string>> {
  const out = new Set<string>()
  for (const id of ids) {
    if (await isSaved(id)) {
      out.add(id)
    }
  }
  return out
}

/** Full GET into the cache. Resolves false when offline or the file is missing. */
export async function saveOffline(id: string): Promise<boolean> {
  const c = cacheStorage()
  const uri = uriFor(id)
  if (!c || !uri) {
    return false
  }
  try {
    const cache = await c.open(RESET_AUDIO_CACHE)
    if (!(await cache.match(uri))) {
      const res = await fetch(uri)
      if (!res.ok || res.status !== 200) {
        return false
      }
      await cache.put(uri, res)
    }
    return true
  } catch {
    return false
  }
}

export async function removeOffline(id: string): Promise<void> {
  const c = cacheStorage()
  const uri = uriFor(id)
  if (c && uri) {
    await (await c.open(RESET_AUDIO_CACHE)).delete(uri)
  }
}
