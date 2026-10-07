/**
 * Persisted reset completions + outcomes (AsyncStorage → localStorage on web).
 * No PII: track id, local date key, timestamp, outcome only.
 */
import AsyncStorage from '@react-native-async-storage/async-storage'

export type ResetOutcome = 'better' | 'same' | 'else'
export interface ResetEntry {
  id: string
  day: string
  at: number
  outcome?: ResetOutcome
}

const KEY = 'praani.resets.v1'
const MAX = 200

export function dayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${dd}`
}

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

export async function recordCompletion(id: string, now = new Date()): Promise<ResetEntry[]> {
  const log = await loadResetLog()
  log.push({ id, day: dayKey(now), at: now.getTime() })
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
