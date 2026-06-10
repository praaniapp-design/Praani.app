import AsyncStorage from '@react-native-async-storage/async-storage'
import type { GuidedBreathingMode } from '../../data/breatheAudioAssets'

const STORAGE_KEY = '@breathe/settings'

export type BreatheSettings = {
  guidedBreathingMode: GuidedBreathingMode
  vibrationEnabled: boolean
  showSessionCountdown: boolean
}

export const BREATHE_SETTINGS_DEFAULTS: BreatheSettings = {
  guidedBreathingMode: 'voice',
  vibrationEnabled: true,
  showSessionCountdown: true,
}

export async function getBreatheSettings(): Promise<BreatheSettings> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY)
  if (!raw) return { ...BREATHE_SETTINGS_DEFAULTS }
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
  if (value === 'voice' || value === 'bell' || value === 'disabled') return value
  // Legacy Laura/Paul picker → single voice pack
  if (value === 'laura' || value === 'paul') return 'voice'
  return BREATHE_SETTINGS_DEFAULTS.guidedBreathingMode
}
