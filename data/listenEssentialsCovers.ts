import type { ImageSourcePropType } from 'react-native'

/** Bundled cover art for legacy essentials (until CDN covers are uploaded). */
export const ESSENTIALS_LOCAL_COVERS: Record<string, ImageSourcePropType> = {
  'legacy-power-of-love': require('../assets/images/meditate6.jpg'),
  'legacy-quick-powerful': require('../assets/images/meditate1.jpg'),
  'legacy-deep-breathing': require('../assets/images/meditate2.jpg'),
  'legacy-yawn-stretch': require('../assets/images/meditate5.jpg'),
  'legacy-deep-quick-relax': require('../assets/images/meditate3.jpg'),
  'legacy-calming': require('../assets/images/meditate4.jpg'),
  'legacy-candle-relax': require('../assets/images/rocks.jpg'),
  'legacy-deep-sleep': require('../assets/images/tea.jpg'),
  'legacy-short-sleep': require('../assets/images/sleep.jpg'),
  'legacy-good-sleep': require('../assets/images/sleep2.jpg'),
}

export function getEssentialsLocalCover(sessionId: string): ImageSourcePropType | null {
  return ESSENTIALS_LOCAL_COVERS[sessionId] ?? null
}
