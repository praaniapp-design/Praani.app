import AsyncStorage from '@react-native-async-storage/async-storage'

/** Voice / Chime / Music toggles. One per scope so Breathe and Yoga can differ. */
export type MixScope = 'yoga' | 'breathe'
export type VoiceMix = { voice: boolean; chime: boolean; music: boolean }
type Stored = Partial<Record<MixScope, Partial<VoiceMix>>>

const KEY = 'praani.voiceMix.v1'

/** First-run defaults: voice ON everywhere. Chime ON for yoga pose changes, OFF for Breathe (the voice is the cue). */
export const MIX_DEFAULTS: Record<MixScope, VoiceMix> = {
  yoga: { voice: true, chime: true, music: false },
  breathe: { voice: true, chime: false, music: false },
}

export function resolveMix(
  scope: MixScope,
  stored: Stored | null,
  musicDefault?: boolean
): VoiceMix {
  const base = { ...MIX_DEFAULTS[scope] }
  void musicDefault
  const s = stored?.[scope]
  return {
    voice: typeof s?.voice === 'boolean' ? s.voice : base.voice,
    chime: typeof s?.chime === 'boolean' ? s.chime : base.chime,
    // Voice only: no music bed under guided voice (it masked the voice). Stored music choices are ignored.
    music: false,
  }
}

export async function loadStoredMix(): Promise<Stored | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Stored) : null
  } catch {
    return null
  }
}

export async function saveMix(scope: MixScope, patch: Partial<VoiceMix>): Promise<void> {
  try {
    const cur = (await loadStoredMix()) ?? {}
    cur[scope] = { ...(cur[scope] ?? {}), ...patch }
    await AsyncStorage.setItem(KEY, JSON.stringify(cur))
  } catch {
    // preferences are best effort
  }
}
