import type { ImageSourcePropType } from 'react-native'

/**
 * Bundled cover art for essentials.
 * Each session id maps to a distinct asset so carousels never show the same image twice in a row.
 */
export const ESSENTIALS_LOCAL_COVERS: Record<string, ImageSourcePropType> = {
  'legacy-power-of-love': require('../assets/images/love.jpg'),
  'legacy-quick-powerful': require('../assets/images/meditate1.jpg'),
  'legacy-deep-breathing': require('../assets/images/meditate2.jpg'),
  'legacy-yawn-stretch': require('../assets/images/meditate5.jpg'),
  'legacy-deep-quick-relax': require('../assets/images/meditate3.jpg'),
  'legacy-calming': require('../assets/images/meditate4.jpg'),
  'legacy-candle-relax': require('../assets/images/rocks.jpg'),
  'legacy-deep-sleep': require('../assets/images/tea.jpg'),
  'legacy-short-sleep': require('../assets/images/sleep.jpg'),
  'legacy-good-sleep': require('../assets/images/sleep2.jpg'),
  'essential-body-scan-3': require('../assets/images/meditate6.jpg'),
  'essential-breathing-6': require('../assets/images/meditate5.jpg'),
  'essential-complete-19': require('../assets/images/rocks.jpg'),
}

/** Fallback pool when a session has no mapped cover — used to avoid blank greys. */
const COVER_FALLBACK_POOL: ImageSourcePropType[] = [
  require('../assets/images/love.jpg'),
  require('../assets/images/meditate1.jpg'),
  require('../assets/images/meditate2.jpg'),
  require('../assets/images/meditate3.jpg'),
  require('../assets/images/meditate4.jpg'),
  require('../assets/images/meditate5.jpg'),
  require('../assets/images/meditate6.jpg'),
  require('../assets/images/rocks.jpg'),
  require('../assets/images/tea.jpg'),
  require('../assets/images/sleep.jpg'),
  require('../assets/images/sleep2.jpg'),
]

export function getEssentialsLocalCover(sessionId: string): ImageSourcePropType | null {
  return ESSENTIALS_LOCAL_COVERS[sessionId] ?? null
}

/** Stable cover for any essentials id — never returns null (avoids grey placeholders). */
export function resolveEssentialsCover(sessionId: string): ImageSourcePropType {
  const mapped = ESSENTIALS_LOCAL_COVERS[sessionId]
  if (mapped) {
    return mapped
  }
  let hash = 0
  for (let i = 0; i < sessionId.length; i++) {
    hash = (hash + sessionId.charCodeAt(i) * (i + 1)) % 997
  }
  return COVER_FALLBACK_POOL[hash % COVER_FALLBACK_POOL.length]
}

/**
 * For a list of session ids, return covers so no two adjacent items share the same source.
 * Prefer mapped covers; rotate fallbacks when a collision would occur.
 */
export function coversWithoutAdjacentDupes(sessionIds: string[]): ImageSourcePropType[] {
  const usedKeys: string[] = []
  const keyOf = (src: ImageSourcePropType) => {
    if (typeof src === 'number') {
      return `n:${src}`
    }
    if (src && typeof src === 'object' && 'uri' in src) {
      return `u:${(src as { uri: string }).uri}`
    }
    return JSON.stringify(src)
  }

  return sessionIds.map((id, index) => {
    let cover = resolveEssentialsCover(id)
    let key = keyOf(cover)
    if (index > 0 && key === usedKeys[index - 1]) {
      for (const alt of COVER_FALLBACK_POOL) {
        const altKey = keyOf(alt)
        if (altKey !== usedKeys[index - 1]) {
          cover = alt
          key = altKey
          break
        }
      }
    }
    usedKeys.push(key)
    return cover
  })
}
