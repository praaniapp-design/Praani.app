import type { ImageSourcePropType } from 'react-native'

/** Local art used when a listen session has no remote cover. */
export const LISTEN_SESSION_BACKDROPS: ImageSourcePropType[] = [
  require('../assets/images/home/home-meditation-hero.webp'),
  require('../assets/images/home/home-meditation.webp'),
  require('../assets/images/breathe/breathe-deep-calm.webp'),
  require('../assets/images/breathe/breathe-hub-hero.webp'),
  require('../assets/images/yoga/courses/evening-unwind.webp'),
  require('../assets/images/yoga/courses/calm-evening-12.webp'),
]

export function pickListenBackdrop(seed: string): ImageSourcePropType {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash + seed.charCodeAt(i)) | 0
  }
  const index = Math.abs(hash) % LISTEN_SESSION_BACKDROPS.length
  return LISTEN_SESSION_BACKDROPS[index]!
}
