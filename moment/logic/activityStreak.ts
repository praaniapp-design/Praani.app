/**
 * Real-activity days and streak. Built only from logs written when something was actually finished on this
 * phone: completed sessions (yoga, breathe, walk, resets), the reset log (incl. the minute button), guided
 * voice completions (bookends, desk moves, meeting prep, pranayama, life tracks), bookend saves, desk-move
 * log and meeting-prep log. No estimates, no cloud guesses.
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import { practiceDayKey } from '../../utils/practiceDayKey'

const KEY = 'praani.activity.v1'
export type ActivityKind = 'voice' | 'pranayama' | 'focus' | 'sleep' | 'checkin' | 'words'
export interface ActivityEntry {
  kind: ActivityKind
  id: string
  at: number
}

export async function loadActivity(): Promise<ActivityEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    const v = raw ? JSON.parse(raw) : []
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export async function logActivity(kind: ActivityKind, id: string, at = Date.now()): Promise<void> {
  try {
    const l = await loadActivity()
    l.push({ kind, id, at })
    await AsyncStorage.setItem(KEY, JSON.stringify(l.slice(-1000)))
  } catch {
    /* storage unavailable */
  }
}

/** Union of practice days (yyyy-mm-dd, Asia/Kolkata) from any list of timestamps. */
export function activityDays(...timestamps: (number | string | undefined)[][]): Set<string> {
  const out = new Set<string>()
  for (const list of timestamps) {
    for (const t of list) {
      if (t == null || t === '') continue
      const k = practiceDayKey(t)
      if (k) out.add(k)
    }
  }
  return out
}

/** Consecutive days ending today (or yesterday, so the streak is not lost before today's practice). */
export function streakFrom(days: Set<string>, now = new Date()): number {
  const d = new Date(now)
  if (!days.has(practiceDayKey(d))) {
    d.setDate(d.getDate() - 1)
    if (!days.has(practiceDayKey(d))) return 0
  }
  let n = 0
  while (days.has(practiceDayKey(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}
