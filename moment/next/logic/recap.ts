/**
 * Your Week / Your Year recap. Built only from what this person actually did on this device.
 * Never invents numbers: a zero is shown as an honest zero, and empty sections are hidden.
 */
import type { ResetEntry } from '../../state/resetStore'
import { RESET_BY_ID } from '../../content/resets'
import type {
  BookendEntry,
  DeskDone,
  FocusDone,
  MeetingDone,
  ParkedThought,
} from '../state/nextStore'
import type { SleepEntry } from './sleep'
import type { CheckIn } from './checkin'

export interface RecapInput {
  resets: ResetEntry[]
  bookends: BookendEntry[]
  parked: ParkedThought[]
  desk: DeskDone[]
  meetings: MeetingDone[]
  focus?: FocusDone[]
  sleep?: SleepEntry[]
  checkins?: CheckIn[]
}

export interface Recap {
  from: number
  to: number
  resets: number
  minutes: number
  activeDays: number
  better: number
  rated: number
  topMoments: { id: string; title: string; count: number }[]
  starts: number
  closes: number
  parked: number
  parkedLighter: number
  deskMoves: number
  meetingsPrepped: number
  focusBlocks: number
  focusMinutes: number
  sleepLogged: number
  checkIns: number
  busiestHour: number | null
  empty: boolean
}

const DAY = 86400000

export function summarise(input: RecapInput, from: number, to: number): Recap {
  const inR = (t: number) => t >= from && t < to
  const r = input.resets.filter((e) => inR(e.at))
  const days = new Set<string>()
  r.forEach((e) => days.add(e.day))
  const bk = input.bookends.filter((e) => inR(e.at))
  bk.forEach((e) => days.add(e.day))
  const counts: Record<string, number> = {}
  r.forEach((e) => (counts[e.id] = (counts[e.id] ?? 0) + 1))
  const top = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, count]) => ({ id, count, title: RESET_BY_ID[id]?.title ?? 'A reset' }))
  const sec = r.reduce((s, e) => s + (e.sec ?? RESET_BY_ID[e.id]?.duration_sec ?? 0), 0)
  const rated = r.filter((e) => e.outcome)
  const parked = input.parked.filter((p) => inR(p.at))
  const desk = input.desk.filter((d) => inR(d.at)).length
  const meetings = input.meetings.filter((m) => inR(m.at)).length
  const focus = (input.focus ?? []).filter((f) => inR(f.at))
  const sleepN = (input.sleep ?? []).filter((e) => inR(e.at)).length
  const checks = (input.checkins ?? []).filter((c) => inR(c.at))
  checks.forEach((c) => days.add(c.day))
  const out: Recap = {
    from,
    to,
    resets: r.length,
    minutes: Math.round(sec / 60),
    activeDays: days.size,
    better: rated.filter((e) => e.outcome === 'better').length,
    rated: rated.length,
    topMoments: top,
    starts: bk.filter((e) => e.kind === 'start').length,
    closes: bk.filter((e) => e.kind === 'close').length,
    parked: parked.length,
    parkedLighter: parked.filter((p) => p.revisited === 'lighter' || p.revisited === 'done').length,
    deskMoves: desk,
    meetingsPrepped: meetings,
    focusBlocks: focus.length,
    focusMinutes: focus.reduce((a, f) => a + f.min, 0),
    sleepLogged: sleepN,
    checkIns: checks.length,
    busiestHour: usualStressHour(r),
    empty: false,
  }
  out.empty =
    out.resets +
      out.starts +
      out.closes +
      out.parked +
      out.deskMoves +
      out.meetingsPrepped +
      out.focusBlocks +
      out.sleepLogged +
      out.checkIns ===
    0
  return out
}

export function weekRange(now: Date): [number, number] {
  const end = new Date(now)
  end.setHours(24, 0, 0, 0)
  return [end.getTime() - 7 * DAY, end.getTime()]
}

export function yearRange(now: Date): [number, number] {
  const end = new Date(now)
  end.setHours(24, 0, 0, 0)
  return [end.getTime() - 365 * DAY, end.getTime()]
}

/**
 * The hour this person usually reaches for a reset (learned from real opens).
 * Needs at least 4 resets in the window and one hour holding 30%+ of them, else null.
 */
export function usualStressHour(entries: { at: number }[]): number | null {
  if (entries.length < 4) return null
  const h: number[] = new Array(24).fill(0)
  entries.forEach((e) => h[new Date(e.at).getHours()]++)
  let best = 0
  for (let i = 1; i < 24; i++) if (h[i] > h[best]) best = i
  return h[best] / entries.length >= 0.3 ? best : null
}

export function fmtHour(h: number): string {
  return `${h % 12 === 0 ? 12 : h % 12} ${h >= 12 ? 'PM' : 'AM'}`
}
