/** Pure program progress: which day is next, whether it is open today, completion. No I/O. */
import type { Program } from '../content/programs'
import { dayKey } from '../state/dayKey'

export type DayOutcome = 'better' | 'same'
export interface DayRecord {
  day: string
  at: number
  outcome?: DayOutcome
}
export interface Enrollment {
  programId: string
  startedAt: number
  /** Keyed by day number (1-based). */
  days: Record<number, DayRecord>
  completedAt?: number
}

export type DayState = 'done' | 'open' | 'locked'

export interface ProgramStatus {
  enrolled: boolean
  /** Next day to do (1-based), or null when every day is done. */
  current: number | null
  /** The current day can be played right now. */
  openNow: boolean
  /** Why the current day is closed. */
  closedReason?: 'tomorrow' | 'later_today'
  doneCount: number
  total: number
  complete: boolean
  /** A day was finished today (local date). */
  doneToday: boolean
  states: DayState[]
}

/**
 * Day N opens on a later calendar day than day N−1 was finished (one day per calendar day).
 * Day 1 is open as soon as you enrol. `unlockHour` (evening programs) also gates by local hour.
 */
export function programStatus(p: Program, e: Enrollment | undefined, now: Date): ProgramStatus {
  const total = p.days.length
  const today = dayKey(now)
  if (!e) {
    const hourOk = p.unlockHour === undefined || now.getHours() >= p.unlockHour
    return {
      enrolled: false,
      current: 1,
      openNow: hourOk,
      closedReason: hourOk ? undefined : 'later_today',
      doneCount: 0,
      total,
      complete: false,
      doneToday: false,
      states: p.days.map((_, i) => (i === 0 && hourOk ? 'open' : 'locked')),
    }
  }
  const doneCount = p.days.filter((d) => e.days[d.n]).length
  const firstOpen = p.days.find((d) => !e.days[d.n])
  const current = firstOpen ? firstOpen.n : null
  const prev = current && current > 1 ? e.days[current - 1] : undefined
  const doneToday = Object.values(e.days).some((r) => r.day === today)
  let openNow = current !== null
  let closedReason: ProgramStatus['closedReason']
  if (current !== null && prev && prev.day >= today) {
    openNow = false
    closedReason = 'tomorrow'
  }
  if (openNow && p.unlockHour !== undefined && now.getHours() < p.unlockHour) {
    openNow = false
    closedReason = 'later_today'
  }
  const states: DayState[] = p.days.map((d) =>
    e.days[d.n] ? 'done' : d.n === current && openNow ? 'open' : 'locked'
  )
  return {
    enrolled: true,
    current,
    openNow,
    closedReason,
    doneCount,
    total,
    complete: current === null,
    doneToday,
    states,
  }
}

export function enroll(p: Program, now: Date): Enrollment {
  return { programId: p.id, startedAt: now.getTime(), days: {} }
}

/** Record day n as done today. Ignores a day that isn't the open one (no skipping ahead). */
export function completeDay(
  p: Program,
  e: Enrollment,
  n: number,
  now: Date,
  outcome?: DayOutcome
): Enrollment {
  const st = programStatus(p, e, now)
  if (st.current !== n || !st.openNow) {
    // Allow attaching an outcome to a day already finished today.
    if (e.days[n] && outcome && e.days[n].day === dayKey(now)) {
      return { ...e, days: { ...e.days, [n]: { ...e.days[n], outcome } } }
    }
    return e
  }
  const days = { ...e.days, [n]: { day: dayKey(now), at: now.getTime(), outcome } }
  const complete = p.days.every((d) => days[d.n])
  return { ...e, days, completedAt: complete ? now.getTime() : e.completedAt }
}

/** Exactly when the next day unlocks: the next local calendar day, at unlockHour if the program has one. */
export function nextOpensLabel(p: Pick<Program, 'unlockHour'>): string {
  if (p.unlockHour === undefined) return 'tomorrow'
  const h = p.unlockHour
  const hh = h % 12 === 0 ? 12 : h % 12
  return `tomorrow at ${hh} ${h < 12 ? 'am' : 'pm'}`
}
