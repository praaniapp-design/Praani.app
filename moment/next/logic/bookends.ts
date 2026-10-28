/** Day Bookends timing: which bookend (if any) fits now, given the person's shift. Works for night shifts. */
import type { BookendEntry, Shift } from '../state/nextStore'
import { dayKey } from '../../state/dayKey'

const mins = (d: Date) => d.getHours() * 60 + d.getMinutes()
/** Signed distance in minutes from `at` to now on a 24h clock, in [-720, 720). */
export function clockDelta(now: number, at: number): number {
  return ((((now - at + 720) % 1440) + 1440) % 1440) - 720
}

/** "start" from 60 min before the shift to 3 h after; "close" from 60 min before the end to 4 h after. */
export function bookendNow(shift: Shift, now: Date): 'start' | 'close' | null {
  const n = mins(now)
  const ds = clockDelta(n, shift.start)
  const de = clockDelta(n, shift.end)
  if (de >= -60 && de <= 240) return 'close'
  if (ds >= -60 && ds <= 180) return 'start'
  return null
}

/**
 * The "work day" a moment belongs to. For a night shift (start > end) the early-morning hours
 * still belong to the shift that started yesterday.
 */
export function workDayKey(shift: Shift, now: Date): string {
  if (shift.start > shift.end && mins(now) <= shift.end + 240) {
    const y = new Date(now)
    y.setDate(y.getDate() - 1)
    return dayKey(y)
  }
  return dayKey(now)
}

export function doneBookend(
  list: BookendEntry[],
  kind: 'start' | 'close',
  shift: Shift,
  now: Date
) {
  const k = workDayKey(shift, now)
  return list.some((e) => e.kind === kind && e.day === k)
}

export function fmtClock(m: number): string {
  const h = Math.floor(m / 60) % 24
  const mm = String(m % 60).padStart(2, '0')
  const ap = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 === 0 ? 12 : h % 12}:${mm} ${ap}`
}
