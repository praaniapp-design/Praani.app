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
  selectedSoundscapeId: 'peaceful-moment',
  selectedSoundscapeUrl: 'https://cdn.medito.app/mp3/backgroundsounds/peaceful-moment-30024.mp3',
  selectedSoundscapeTitle: 'Peaceful moment',
}

export async function getBreatheSettings(): Promise<BreatheSettings> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return { ...BREATHE_SETTINGS_DEFAULTS }
  }
  try {
    const parsed = JSON.parse(raw) as Partial<BreatheSettings>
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
      selectedSoundscapeId:
        typeof parsed.selectedSoundscapeId === 'string' ? parsed.selectedSoundscapeId : undefined,
      selectedSoundscapeUrl:
        typeof parsed.selectedSoundscapeUrl === 'string' ? parsed.selectedSoundscapeUrl : undefined,
      selectedSoundscapeTitle:
        typeof parsed.selectedSoundscapeTitle === 'string'
          ? parsed.selectedSoundscapeTitle
          : undefined,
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
