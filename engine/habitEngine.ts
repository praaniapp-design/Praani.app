import { nextStreakAfterSession } from './streakEngine'

/** ISO date (local calendar day) yyyy-mm-dd */
export function habitTodayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * Current streak ending at the most recent completion day.
 * Gaps reset the streak (same rules as practice streaks).
 */
export function computeHabitStreak(days: string[]): number {
  if (!days.length) {
    return 0
  }
  const sorted = [...new Set(days)].sort()
  let streak = 0
  let lastDay: string | null = null
  for (const d of sorted) {
    streak = nextStreakAfterSession(streak, lastDay, `${d}T12:00:00Z`)
    lastDay = d
  }
  return streak
}

/** True if the habit was completed on the given calendar day. */
export function isHabitDoneOn(days: string[], day: string): boolean {
  return days.includes(day)
}

/** Count distinct completion days that fall within the last N calendar days (inclusive of today). */
export function completionsInLastNDays(days: string[], n: number, date = new Date()): number {
  const want = new Set<string>()
  for (let i = 0; i < n; i++) {
    const d = new Date(date)
    d.setDate(d.getDate() - i)
    want.add(habitTodayKey(d))
  }
  return days.filter((d) => want.has(d)).length
}

/** Last N calendar days oldest → newest, with done flag. */
export function habitDotWindow(
  days: string[],
  n: number,
  date = new Date()
): { day: string; done: boolean }[] {
  const done = new Set(days)
  const out: { day: string; done: boolean }[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(date)
    d.setDate(d.getDate() - i)
    const key = habitTodayKey(d)
    out.push({ day: key, done: done.has(key) })
  }
  return out
}
