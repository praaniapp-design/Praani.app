const MEDITO_CACHE = 'praani-listen-audio-v1'
const LEGACY_CACHE = 'praani-legacy-meditations-v1'

export async function openMeditoAudioCache(): Promise<Cache> {
  return caches.open(MEDITO_CACHE)
}

export async function openLegacyMeditationCache(): Promise<Cache> {
  return caches.open(LEGACY_CACHE)
}

export async function cacheAudioUrl(url: string): Promise<Response> {
  const cache = await openMeditoAudioCache()
  const existing = await cache.match(url)
  if (existing) {
    return existing
  }

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Download failed (${response.status})`)
  }
  await cache.put(url, response.clone())
  return response
}

export async function isAudioCached(url: string): Promise<boolean> {
  const cache = await openMeditoAudioCache()
  const match = await cache.match(url)
  return Boolean(match)
}

export async function getCachedAudioBlobUrl(url: string): Promise<string | null> {
  const cache = await openMeditoAudioCache()
  const match = await cache.match(url)
  if (!match) {
    return null
  }
  const blob = await match.blob()
  return URL.createObjectURL(blob)
}

export async function removeCachedAudio(url: string): Promise<void> {
  const cache = await openMeditoAudioCache()
  await cache.delete(url)
}

export async function cacheLegacyMeditation(url: string): Promise<void> {
  const cache = await openLegacyMeditationCache()
  const existing = await cache.match(url)
  if (existing) {
    return
  }
  const response = await fetch(url)
  if (response.ok) {
    await cache.put(url, response)
  }
}

export async function isLegacyMeditationCached(url: string): Promise<boolean> {
  const cache = await openLegacyMeditationCache()
  return Boolean(await cache.match(url))
}

export function filenameFromUrl(url: string): string | undefined {
  const parts = url.split('/')
  const name = parts[parts.length - 1]
  return name || undefined
}
