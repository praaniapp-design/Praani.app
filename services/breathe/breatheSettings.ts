import AsyncStorage from '@react-native-async-storage/async-storage'
import type { GuidedBreathingMode } from '../../data/breatheAudioAssets'

const STORAGE_KEY = '@breathe/settings'

export type BreatheSettings = {
  guidedBreathingMode: GuidedBreathingMode
  vibrationEnabled: boolean
  showSessionCountdown: boolean
  /** ID of the soundscape chosen in Sound Studio for background music mode */
  selectedSoundscapeId?: string
  /** Streaming URL of the selected soundscape */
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
  selectedSoundscapeId: 'chimes-and-tones',
  selectedSoundscapeUrl: 'https://cdn.medito.app/mp3/backgroundsounds/chimes-and-tones-60024.mp3',
  selectedSoundscapeTitle: 'Chimes',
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
    // Migrate the previous factory default (Peace / Peaceful moment) to Chimes.
    // Explicit user picks titled "Peace" are left alone.
    const isLegacyDefaultScape =
      savedId === 'peaceful-moment' && (savedTitle == null || savedTitle === 'Peaceful moment')
    return {
      guidedBreathingMode: normalizeGuidedMode(parsed.guidedBreathingMode),
      vibrationEnabled:
        typeof parsed.vibrationEnabled === 'boolean'
          ? parsed.vibrationEnabled
          : BREATHE_SETTINGS_DEFAULTS.vibrationEnabled,
      showSessionCountdown:
        typeof parsed.showSessionCountdown === 'boolean'
          ? parsed.showSessionCountdown
          : BREATHE_SETTINGS_DEFAULTS.showSessionCountdown,
      selectedSoundscapeId: isLegacyDefaultScape
        ? BREATHE_SETTINGS_DEFAULTS.selectedSoundscapeId
        : savedId ?? BREATHE_SETTINGS_DEFAULTS.selectedSoundscapeId,
      selectedSoundscapeUrl: isLegacyDefaultScape
        ? BREATHE_SETTINGS_DEFAULTS.selectedSoundscapeUrl
        : typeof parsed.selectedSoundscapeUrl === 'string'
        ? parsed.selectedSoundscapeUrl
        : BREATHE_SETTINGS_DEFAULTS.selectedSoundscapeUrl,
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
  const next = { ...current, ...patch }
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
