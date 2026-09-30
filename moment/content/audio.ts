/** Ambient beds — require so Metro/Expo web export bundles them. */
import type { AVPlaybackSource } from 'expo-av';

const BEDS: Record<string, AVPlaybackSource> = {
  '/audio/soft-listening-bed.mp3': require('../../assets/audio/soft-listening-bed.mp3'),
  'listen-kit-soft': require('../../assets/audio/soft-listening-bed.mp3'),
};

/** Resolve bundled ambient source for a session id or audioSrc path. */
export function ambientSourceFor(
  sessionId: string,
  audioSrc?: string | null
): AVPlaybackSource | null {
  if (audioSrc && BEDS[audioSrc]) return BEDS[audioSrc];
  if (BEDS[sessionId]) return BEDS[sessionId];
  return null;
}
