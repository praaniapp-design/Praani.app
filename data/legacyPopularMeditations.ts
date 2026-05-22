import type { Meditation } from './meditations'
import { anxiety, popular, sleep } from './meditations'

/** Legacy bundled sessions (formerly Home POPULAR / ANXIETY / SLEEP). */
export function getLegacyPopularMeditations(): Meditation[] {
  const seen = new Set<string>()
  const combined: Meditation[] = []
  for (const item of [...popular, ...anxiety, ...sleep]) {
    if (seen.has(item.id)) continue
    seen.add(item.id)
    combined.push(item)
  }
  return combined.sort((a, b) => a.order - b.order)
}

export const LEGACY_POPULAR_MEDITATIONS = getLegacyPopularMeditations()
