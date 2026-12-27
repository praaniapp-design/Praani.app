/**
 * Persisted reset completions + outcomes (AsyncStorage → localStorage on web).
 * No PII: track id, local date key, timestamp, outcome only.
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import { dayKey } from './dayKey'

export type ResetOutcome = 'better' | 'same' | 'else'
export interface ResetEntry {
  id: string
  day: string
  at: number
  outcome?: ResetOutcome
  /** Mood picked in "What's on your mind?" before this reset (local only). */
  moodBefore?: string
  /** Seconds of audio the reset ran for. */
  sec?: number
}

const KEY = 'praani.resets.v1'
/** Roughly three years at one or two a day, so a member's totals are never cut short. */
const MAX = 1500

export { dayKey }

export async function loadResetLog(): Promise<ResetEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    const v = raw ? JSON.parse(raw) : []
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

async function save(log: ResetEntry[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(log.slice(-MAX)))
  } catch {
    /* storage unavailable — anti-repeat degrades to session only */
  }
}

export async function recordCompletion(
  id: string,
  now = new Date(),
  extra: { moodBefore?: string; sec?: number } = {}
): Promise<ResetEntry[]> {
  const log = await loadResetLog()
  const e: ResetEntry = { id, day: dayKey(now), at: now.getTime() }
  if (extra.moodBefore) {
    e.moodBefore = extra.moodBefore
  }
  if (extra.sec) {
    e.sec = Math.round(extra.sec)
  }
  log.push(e)
  await save(log)
  return log
}

export async function recordOutcome(id: string, outcome: ResetOutcome): Promise<ResetEntry[]> {
  const log = await loadResetLog()
  for (let i = log.length - 1; i >= 0; i--) {
    if (log[i].id === id && !log[i].outcome) {
      log[i].outcome = outcome
      break
    }
  }
  await save(log)
  return log
}

export function doneTodaySet(log: ResetEntry[], now = new Date()): Set<string> {
  const k = dayKey(now)
  return new Set(log.filter((e) => e.day === k).map((e) => e.id))
}

/** Last mood answers — local only, never sent. */
const MIND_KEY = 'praani.mind.v1'
export async function saveMindAnswers(a: {
  mood: string
  situation?: string
  need?: string
}): Promise<void> {
  try {
    await AsyncStorage.setItem(MIND_KEY, JSON.stringify({ ...a, at: Date.now() }))
  } catch {
    /* ignore */
  }
}
const ONBOARD_KEY = 'praani.mind.onboardPending'
let pendingMem = false
export async function setMindOnboardPending(v: boolean): Promise<void> {
  pendingMem = v
  try {
    v ? await AsyncStorage.setItem(ONBOARD_KEY, '1') : await AsyncStorage.removeItem(ONBOARD_KEY)
  } catch {
    /* ignore */
  }
}
export async function takeMindOnboardPending(): Promise<boolean> {
  if (pendingMem) {
    pendingMem = false
    void AsyncStorage.removeItem(ONBOARD_KEY).catch(() => undefined)
    return true
  }
  try {
    const v = await AsyncStorage.getItem(ONBOARD_KEY)
    if (v) {
      await AsyncStorage.removeItem(ONBOARD_KEY)
    }
    return v === '1'
  } catch {
    return false
  }
}

export interface ResetSummary {
  /** Completed resets in range. */
  total: number
  /** Resets that got an outcome answer. */
  answered: number
  better: number
  /** Most frequent "before" mood in range, if any. */
  topMood: string | null
}

/** Before/after summary for Progress. `sinceDay` is an inclusive YYYY-MM-DD lower bound (null = all time). */
export function summariseResets(log: ResetEntry[], sinceDay: string | null): ResetSummary {
  const rows = log.filter((e) => (sinceDay ? e.day >= sinceDay : true))
  const answered = rows.filter((e) => e.outcome)
  const counts = new Map<string, number>()
  for (const e of rows) {
    if (e.moodBefore) {
      counts.set(e.moodBefore, (counts.get(e.moodBefore) ?? 0) + 1)
    }
  }
  let topMood: string | null = null
  let best = 0
  for (const [m, c] of counts) {
    if (c > best) {
      best = c
      topMood = m
    }
  }
  return {
    total: rows.length,
    answered: answered.length,
    better: answered.filter((e) => e.outcome === 'better').length,
    topMood,
  }
}

// ---- "Best with earbuds in" hint: first 3 plays only ----
const BUDS_KEY = 'praani.budsHint.v1'
export const BUDS_HINT_PLAYS = 3
let budsMem: number | null = null
export async function budsHintCount(): Promise<number> {
  if (budsMem !== null) {
    return budsMem
  }
  try {
    budsMem = Number(await AsyncStorage.getItem(BUDS_KEY)) || 0
  } catch {
    budsMem = 0
  }
  return budsMem
}
/** Call once per reset play; resolves true when the hint should show for this play. */
export async function takeBudsHint(): Promise<boolean> {
  const n = await budsHintCount()
  if (n >= BUDS_HINT_PLAYS) {
    return false
  }
  budsMem = n + 1
  try {
    await AsyncStorage.setItem(BUDS_KEY, String(n + 1))
  } catch {
    /* memory only */
  }
  return true
}
