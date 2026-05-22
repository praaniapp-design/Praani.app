import { filenameFromUrl, openLegacyMeditationCache } from '../services/web/audioCache'

export const useFiles = async (filetype: string) => {
  if (!filetype) {
    return undefined
  }

  try {
    const cache = await openLegacyMeditationCache()
    const keys = await cache.keys()
    return keys
      .map((request) => filenameFromUrl(request.url))
      .filter((name): name is string => Boolean(name && name.includes(filetype)))
  } catch {
    return []
  }
}
