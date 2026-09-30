/** Ambient beds — require so Metro/Expo web export bundles them. */
import { Asset } from 'expo-asset';
import type { AVPlaybackSource } from 'expo-av';
import { Platform } from 'react-native';

const BEDS: Record<string, number> = {
  '/audio/soft-listening-bed.mp3': require('../../assets/audio/soft-listening-bed.mp3'),
  'listen-kit-soft': require('../../assets/audio/soft-listening-bed.mp3'),
};

/** Resolve bundled ambient source for a session id or audioSrc path. */
export function ambientSourceFor(
  sessionId: string,
  audioSrc?: string | null
): AVPlaybackSource | null {
  const mod =
    (audioSrc && BEDS[audioSrc] !== undefined ? BEDS[audioSrc] : undefined) ??
    BEDS[sessionId];
  if (mod === undefined) return null;
  return mod as AVPlaybackSource;
}

/**
 * Resolve a playable source — on web, prefer explicit URI from Expo Asset
 * so Soft Listening ambient actually loads (require module alone can fail createAsync).
 */
export async function resolveAmbientPlaybackSource(
  sessionId: string,
  audioSrc?: string | null
): Promise<AVPlaybackSource | null> {
  const mod =
    (audioSrc && BEDS[audioSrc] !== undefined ? BEDS[audioSrc] : undefined) ??
    BEDS[sessionId];
  if (mod === undefined) return null;

  if (Platform.OS !== 'web') {
    return mod as AVPlaybackSource;
  }

  try {
    const asset = Asset.fromModule(mod);
    if (!asset.uri && !asset.localUri) {
      await asset.downloadAsync();
    } else if (!asset.downloaded) {
      await asset.downloadAsync().catch(() => undefined);
    }
    const uri = asset.localUri || asset.uri;
    if (uri) {
      return { uri };
    }
  } catch {
    /* fall through to module source */
  }
  return mod as AVPlaybackSource;
}
