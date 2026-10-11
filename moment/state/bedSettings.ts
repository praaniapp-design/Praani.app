/** "Background music" setting (You tab). Default ON at 100%; level is 50–100%. Local only. */
import AsyncStorage from '@react-native-async-storage/async-storage'

/** A Sounds loop chosen as the reset bed ("Use as background"). Absent = Cosmic Waves. */
export interface BedLoop {
  id: string
  title: string
  url: string
}
export interface BedSettings {
  enabled: boolean
  level: number
  loop?: BedLoop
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
    mem = {
      enabled: v.enabled !== false,
      level: clampLevel(v.level ?? 1),
      ...(validLoop(v.loop) ? { loop: v.loop } : {}),
    }
  } catch {
    mem = { ...BED_DEFAULTS }
  }
  return mem
}

const validLoop = (l: unknown): l is BedLoop =>
  !!l &&
  typeof (l as BedLoop).id === 'string' &&
  typeof (l as BedLoop).url === 'string' &&
  /^https?:\/\//.test((l as BedLoop).url)

export const DEFAULT_BED_TITLE = 'Cosmic Waves'
export const bedTitle = (s: BedSettings) => s.loop?.title ?? DEFAULT_BED_TITLE

/** patch.loop = null resets to Cosmic Waves. */
export async function saveBedSettings(
  patch: Partial<Omit<BedSettings, 'loop'>> & { loop?: BedLoop | null }
): Promise<BedSettings> {
  const cur = await loadBedSettings()
  const loop =
    patch.loop === null
      ? undefined
      : patch.loop !== undefined
      ? validLoop(patch.loop)
        ? patch.loop
        : cur.loop
      : cur.loop
  mem = {
    enabled: patch.enabled ?? cur.enabled,
    level: clampLevel(patch.level ?? cur.level),
    ...(loop ? { loop } : {}),
  }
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

/** Sounds loops are mastered loud (ambient, not ducked like Cosmic Waves at −30 LUFS): scale them under the voice. */
export const SOUND_LOOP_BED_SCALE = 0.25

export type BedSource =
  | { kind: 'custom'; url: string; isLooping: true; scale: number }
  | { kind: 'cosmic-loop'; isLooping: true; scale: 1 }
  | { kind: 'cosmic-fade'; isLooping: false; scale: 1 }

/** Try order for the reset bed: the chosen Sounds loop, then Cosmic Waves loop, then its pre-faded one-shot. */
export function bedSources(s: BedSettings): BedSource[] {
  const base: BedSource[] = [
    { kind: 'cosmic-loop', isLooping: true, scale: 1 },
    { kind: 'cosmic-fade', isLooping: false, scale: 1 },
  ]
  return s.loop
    ? [{ kind: 'custom', url: s.loop.url, isLooping: true, scale: SOUND_LOOP_BED_SCALE }, ...base]
    : base
}
