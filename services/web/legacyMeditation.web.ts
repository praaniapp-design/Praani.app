import { cacheLegacyMeditation, filenameFromUrl, isLegacyMeditationCached } from './audioCache'

export { filenameFromUrl }

export async function downloadLegacyMeditation(uri: string): Promise<boolean> {
  await cacheLegacyMeditation(uri)
  return isLegacyMeditationCached(uri)
}
