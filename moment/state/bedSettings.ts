/** "Background music" setting (You tab). Default ON at 100%; level is 50–100%. Local only. */
import AsyncStorage from '@react-native-async-storage/async-storage'

export interface BedSettings {
  enabled: boolean
  level: number
}
export const BED_DEFAULTS: BedSettings = { enabled: true, level: 1 }
export const BED_LEVELS = [0.5, 0.75, 1] as const
const KEY = 'praani.bed.v1'
let mem: BedSettings | null = null
const subs = new Set<(s: BedSettings) => void>()

export const clampLevel = (l: number) => Math.max(0.5, Math.min(1, Number.isFinite(l) ? l : 1))
/** Effective bed gain (0 = off). */
export const bedGain = (s: BedSettings) => (s.enabled ? clampLevel(s.level) : 0)

export async function loadBedSettings(): Promise<BedSettings> {
  if (mem) {
    return mem
  }
  try {
    const raw = await AsyncStorage.getItem(KEY)
    const v = raw ? (JSON.parse(raw) as Partial<BedSettings>) : {}
    mem = { enabled: v.enabled !== false, level: clampLevel(v.level ?? 1) }
  } catch {
    mem = { ...BED_DEFAULTS }
  }
  return mem
}

export async function saveBedSettings(patch: Partial<BedSettings>): Promise<BedSettings> {
  const cur = await loadBedSettings()
  mem = { enabled: patch.enabled ?? cur.enabled, level: clampLevel(patch.level ?? cur.level) }
  await AsyncStorage.setItem(KEY, JSON.stringify(mem)).catch(() => undefined)
  subs.forEach((f) => f(mem as BedSettings))
  return mem
}

export function onBedSettings(f: (s: BedSettings) => void): () => void {
  subs.add(f)
  return () => {
    subs.delete(f)
  }
}
export function __resetBedMem() {
  mem = null
}
