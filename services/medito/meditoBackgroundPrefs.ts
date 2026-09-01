import AsyncStorage from '@react-native-async-storage/async-storage'
import type { MeditoBackgroundSound } from '../../types/medito'

const KEY_BG_SOUND = '@medito/bg_sound'
const KEY_BG_VOLUME = '@medito/bg_volume'
const KEY_GUIDE = '@medito/guide_name'
const KEY_DURATION = '@medito/duration_ms'

export const DEFAULT_BG_VOLUME = 0.35

export async function getSelectedBackgroundSound(): Promise<MeditoBackgroundSound | null> {
  const raw = await AsyncStorage.getItem(KEY_BG_SOUND)
  if (!raw) {
    return null
  }
  try {
    const parsed = JSON.parse(raw) as MeditoBackgroundSound
    if (parsed.id === '0' || !parsed.path) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export async function setSelectedBackgroundSound(sound: MeditoBackgroundSound): Promise<void> {
  if (sound.id === '0' || !sound.path) {
    await AsyncStorage.removeItem(KEY_BG_SOUND)
    return
  }
  await AsyncStorage.setItem(KEY_BG_SOUND, JSON.stringify(sound))
}

export async function getBackgroundVolume(): Promise<number> {
  const raw = await AsyncStorage.getItem(KEY_BG_VOLUME)
  if (raw == null) {
    return DEFAULT_BG_VOLUME
  }
  const vol = Number(raw)
  return Number.isFinite(vol) ? Math.min(1, Math.max(0, vol)) : DEFAULT_BG_VOLUME
}

export async function setBackgroundVolume(volume: number): Promise<void> {
  await AsyncStorage.setItem(KEY_BG_VOLUME, String(Math.min(1, Math.max(0, volume))))
}

export async function getGuidePreference(): Promise<string | null> {
  return AsyncStorage.getItem(KEY_GUIDE)
}

export async function setGuidePreference(guideName: string): Promise<void> {
  await AsyncStorage.setItem(KEY_GUIDE, guideName)
}

export async function getDurationPreference(): Promise<number | null> {
  const raw = await AsyncStorage.getItem(KEY_DURATION)
  if (raw == null) {
    return null
  }
  const n = Number(raw)
  return Number.isFinite(n) ? n : null
}

export async function setDurationPreference(durationMs: number): Promise<void> {
  await AsyncStorage.setItem(KEY_DURATION, String(durationMs))
}
