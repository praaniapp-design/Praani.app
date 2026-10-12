import AsyncStorage from '@react-native-async-storage/async-storage'
import type { GuidedBreathingMode } from '../../data/breatheAudioAssets'
import { resolveSoundLoopId, soundUrl } from '../sounds/soundLoops'

const STORAGE_KEY = '@breathe/settings'

export type BreatheSettings = {
  guidedBreathingMode: GuidedBreathingMode
  vibrationEnabled: boolean
  showSessionCountdown: boolean
  /** ID of the soundscape chosen in Sound Studio for background music mode */
  selectedSoundscapeId?: string
  /** Bundled loop URL (praani-sound://<id>) of the selected soundscape */
  selectedSoundscapeUrl?: string
  /** Display name shown in Profile settings */
  selectedSoundscapeTitle?: string
  /** Whether background music plays during breathing sessions (default: true) */
  backgroundMusicEnabled?: boolean
}

export const BREATHE_SETTINGS_DEFAULTS: BreatheSettings = {
  guidedBreathingMode: 'voice',
  vibrationEnabled: true,
  showSessionCountdown: true,
  selectedSoundscapeId: 'calm',
  selectedSoundscapeUrl: 'praani-sound://calm',
  selectedSoundscapeTitle: 'Calm',
  backgroundMusicEnabled: true,
}

export async function getBreatheSettings(): Promise<BreatheSettings> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return { ...BREATHE_SETTINGS_DEFAULTS }
  }
  try {
    const parsed = JSON.parse(raw) as Partial<BreatheSettings>
    const savedId =
      typeof parsed.selectedSoundscapeId === 'string' ? parsed.selectedSoundscapeId : undefined
    const savedTitle =
      typeof parsed.selectedSoundscapeTitle === 'string'
        ? parsed.selectedSoundscapeTitle
        : undefined
    // Migrate the previous factory default (Peace / Peaceful moment) to the default (Calm).
    // Explicit user picks titled "Peace" are left alone.
    const isLegacyDefaultScape =
      savedId === 'peaceful-moment' && (savedTitle == null || savedTitle === 'Peaceful moment')
    return {
      guidedBreathingMode: normalizeGuidedMode(parsed.guidedBreathingMode),
      // Always on — no Profile toggles; ignore any stored off values.
      vibrationEnabled: true,
      showSessionCountdown: true,
      selectedSoundscapeId: isLegacyDefaultScape
        ? BREATHE_SETTINGS_DEFAULTS.selectedSoundscapeId
        : savedId === 'off'
        ? 'off'
        : resolveSoundLoopId(savedId) ?? BREATHE_SETTINGS_DEFAULTS.selectedSoundscapeId,
      // Old builds stored stream URLs; always point at the bundled loop for the resolved id.
      selectedSoundscapeUrl:
        isLegacyDefaultScape || savedId === 'off'
          ? BREATHE_SETTINGS_DEFAULTS.selectedSoundscapeUrl
          : soundUrl(resolveSoundLoopId(savedId) ?? 'calm'),
      selectedSoundscapeTitle: isLegacyDefaultScape
        ? BREATHE_SETTINGS_DEFAULTS.selectedSoundscapeTitle
        : savedTitle ?? BREATHE_SETTINGS_DEFAULTS.selectedSoundscapeTitle,
      backgroundMusicEnabled:
        typeof parsed.backgroundMusicEnabled === 'boolean'
          ? parsed.backgroundMusicEnabled
          : BREATHE_SETTINGS_DEFAULTS.backgroundMusicEnabled,
    }
  } catch {
    return { ...BREATHE_SETTINGS_DEFAULTS }
  }
}

export async function saveBreatheSettings(
  patch: Partial<BreatheSettings>
): Promise<BreatheSettings> {
  const current = await getBreatheSettings()
  const next = {
    ...current,
    ...patch,
    // Keep phase vibration + session countdown permanently on.
    vibrationEnabled: true,
    showSessionCountdown: true,
  }
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  return next
}

function normalizeGuidedMode(value: unknown): GuidedBreathingMode {
  if (value === 'voice' || value === 'music' || value === 'disabled') {
    return value
  }
  // Legacy bell mode → music mode
  if (value === 'bell') {
    return 'music'
  }
  // Legacy Laura/Paul picker → voice
  if (value === 'laura' || value === 'paul') {
    return 'voice'
  }
  return BREATHE_SETTINGS_DEFAULTS.guidedBreathingMode
}
