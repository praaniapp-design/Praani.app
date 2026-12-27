/**
 * "Your day": three small steps shaped by this person's shift, check-ins and what has helped before.
 * Pure and built only from their own on-device logs. A step is ticked only when it was really done.
 */
import type { ActivityEntry } from '../../logic/activityStreak'
import type { ResetEntry } from '../../state/resetStore'
import type { BookendEntry, Shift } from '../state/nextStore'
import { doneBookend, fmtClock, workDayKey } from './bookends'
import type { CheckIn } from './checkin'

export interface HelpfulReset {
  id: string
  better: number
  rated: number
}

/** Resets this person marked "better" at least twice, and most of the time. Best first. */
export function helpfulResets(log: ResetEntry[]): HelpfulReset[] {
  const by = new Map<string, HelpfulReset>()
  for (const e of log) {
    if (!e.outcome) continue
    const h = by.get(e.id) ?? { id: e.id, better: 0, rated: 0 }
    h.rated++
    if (e.outcome === 'better') h.better++
    by.set(e.id, h)
  }
  return [...by.values()]
    .filter((h) => h.better >= 2 && h.better / h.rated >= 0.6)
    .sort((a, b) => b.better / b.rated - a.better / a.rated || b.better - a.better)
}

export type PlanStepId = 'start' | 'reset' | 'close' | 'checkin' | 'sleep'
export interface PlanStep {
  id: PlanStepId
  title: string
  sub: string
  done: boolean
  /** Reset to open for the middle step. */
  trackId?: string
}

export interface PlanInput {
  now: Date
  shift: Shift
  log: ResetEntry[]
  bookends: BookendEntry[]
  checkins: CheckIn[]
  activity: ActivityEntry[]
  /** What Home would suggest right now. */
  pick: { id: string; title: string }
  /** Title of a reset this person can open now, or null when it is locked or not for this hour. */
  playable: (id: string) => string | null
}

export function todayPlan(i: PlanInput): PlanStep[] {
  const today = workDayKey(i.shift, i.now)
  const onToday = (at: number) => workDayKey(i.shift, new Date(at)) === today
  const helped = helpfulResets(i.log).find((h) => i.playable(h.id))
  const middle: PlanStep = {
    id: 'reset',
    title: helped ? i.playable(helped.id)! : i.pick.title,
    sub: helped
      ? `Helped you ${helped.better} of ${helped.rated} times`
      : 'One short reset, any time',
    done: i.log.some((e) => onToday(e.at)),
    trackId: helped?.id ?? i.pick.id,
  }
  const [y, m, d] = today.split('-').map(Number)
  const dow = new Date(y, m - 1, d).getDay()
  if (dow === 0 || dow === 6) {
    return [
      {
        id: 'checkin',
        title: 'Check in',
        sub: 'Mood and energy, two taps',
        done: i.checkins.some((c) => onToday(c.at)),
      },
      middle,
      {
        id: 'sleep',
        title: 'Wind down',
        sub: 'Sleep kit, before bed',
        done: i.activity.some((a) => a.kind === 'sleep' && onToday(a.at)),
      },
    ]
  }
  return [
    {
      id: 'start',
      title: 'Start my day',
      sub: `Around ${fmtClock(i.shift.start)}`,
      done: doneBookend(i.bookends, 'start', i.shift, i.now),
    },
    middle,
    {
      id: 'close',
      title: 'Close my day',
      sub: `Around ${fmtClock(i.shift.end)}`,
      done: doneBookend(i.bookends, 'close', i.shift, i.now),
    },
  ]
}

interface Session {
  completedAt: string
  durationMinutes?: number
}

export interface SoFar {
  minutes: number
  days: number
  sessions: number
  better: number
  rated: number
  helpful: HelpfulReset | null
}

/**
 * Everything done so far on this device. A reset played in the full player is written to both the reset log
 * and the session list, so a session finishing within two minutes of a logged reset is counted once.
 */
export function soFar(
  log: ResetEntry[],
  sessions: Session[],
  activityDays: number,
  resetSec: (id: string) => number
): SoFar {
  const times = log.map((e) => e.at)
  const own = sessions.filter((s) => {
    const t = new Date(s.completedAt).getTime()
    return !times.some((x) => Math.abs(x - t) < 120000)
  })
  const sec = log.reduce((n, e) => n + (e.sec ?? resetSec(e.id)), 0)
  const rated = log.filter((e) => e.outcome)
  return {
    minutes:
      Math.round(sec / 60) + own.reduce((n, s) => n + Math.max(0, s.durationMinutes ?? 0), 0),
    days: activityDays,
    sessions: log.length + own.length,
    better: rated.filter((e) => e.outcome === 'better').length,
    rated: rated.length,
    helpful: helpfulResets(log)[0] ?? null,
  }
}
