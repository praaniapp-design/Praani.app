/**
 * "Your week": a private, on-device summary built ONLY from the user's own reset log.
 * Nothing here is invented or estimated: no log, no number. Never uploaded, never shown to an employer.
 */
import { dayKey, type ResetEntry } from '../state/resetStore'

export interface WeekSummary {
  /** Monday of the week, local YYYY-MM-DD. */
  weekStart: string
  resets: number
  days: number
  minutes: number
  /** Resets with a "how do you feel now" answer. */
  rated: number
  better: number
  topMood: string | null
  /** Better-rate against last week, only when both weeks have at least MIN_RATED answers. */
  trend: 'up' | 'down' | 'steady' | null
  /** True once there is enough to say something (2+ resets). Below it, show the honest empty state. */
  enough: boolean
}

export const MIN_RATED = 3
export const MIN_RESETS = 2

/** Monday 00:00 local of the week containing `d`. */
export function weekStartOf(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const back = (x.getDay() + 6) % 7
  x.setDate(x.getDate() - back)
  return x
}

function rows(log: ResetEntry[], from: Date, days: number): ResetEntry[] {
  const a = dayKey(from)
  const end = new Date(from)
  end.setDate(end.getDate() + days)
  const b = dayKey(end)
  return log.filter((e) => e.day >= a && e.day < b)
}

export function summariseWeek(log: ResetEntry[], now: Date = new Date()): WeekSummary {
  const start = weekStartOf(now)
  const prev = new Date(start)
  prev.setDate(prev.getDate() - 7)
  const cur = rows(log, start, 7)
  const last = rows(log, prev, 7)
  const rate = (r: ResetEntry[]) => {
    const rated = r.filter((e) => e.outcome)
    return { rated: rated.length, better: rated.filter((e) => e.outcome === 'better').length }
  }
  const c = rate(cur)
  const p = rate(last)
  let trend: WeekSummary['trend'] = null
  if (c.rated >= MIN_RATED && p.rated >= MIN_RATED) {
    const diff = c.better / c.rated - p.better / p.rated
    trend = diff > 0.15 ? 'up' : diff < -0.15 ? 'down' : 'steady'
  }
  const counts = new Map<string, number>()
  for (const e of cur) {
    if (e.moodBefore) {
      counts.set(e.moodBefore, (counts.get(e.moodBefore) ?? 0) + 1)
    }
  }
  let topMood: string | null = null
  let best = 0
  for (const [m, n] of counts) {
    if (n > best) {
      best = n
      topMood = m
    }
  }
  return {
    weekStart: dayKey(start),
    resets: cur.length,
    days: new Set(cur.map((e) => e.day)).size,
    minutes: Math.max(0, Math.round(cur.reduce((s, e) => s + (e.sec ?? 0), 0) / 60)),
    rated: c.rated,
    better: c.better,
    topMood,
    trend,
    enough: cur.length >= MIN_RESETS,
  }
}

/** Fri, Sat, Sun: the week is (nearly) over, so Home offers the card. */
export function isWeekEnd(now: Date = new Date()): boolean {
  const d = now.getDay()
  return d === 5 || d === 6 || d === 0
}

/** Reset that suits what the user most often felt before a reset. */
export const MOOD_NEXT_STEP: Record<string, string> = {
  overwhelmed: 'too-much-to-do',
  worried: 'when-youre-worried-about-a-mistake',
  upset: 'when-someone-upset-you',
  drained: 'when-you-feel-drained',
  scattered: 'when-you-cant-focus',
  doubting: 'when-you-doubt-yourself',
  stuck: 'when-you-cant-start',
  okay: 'just-need-a-reset',
}

export interface NextStep {
  trackId: string
  line: string
}

/**
 * One suggested next step. Uses the reset matching the week's most common mood when the user can play it,
 * otherwise a free one. With no data it simply points at the quick reset.
 */
export function suggestNextStep(
  w: WeekSummary,
  canPlay: (trackId: string) => boolean,
  quickId = 'just-need-a-reset'
): NextStep {
  if (!w.enough || !w.topMood) {
    return { trackId: quickId, line: 'Start next week with one short reset on Monday morning.' }
  }
  const want = MOOD_NEXT_STEP[w.topMood] ?? quickId
  const trackId = canPlay(want) ? want : quickId
  return {
    trackId,
    line:
      trackId === want && want !== quickId
        ? 'Try this one early next week, before the usual pressure builds.'
        : 'Start next week with one short reset on Monday morning.',
  }
}

export function trendLine(w: WeekSummary): string | null {
  if (w.rated === 0) {
    return null
  }
  const base = `You felt better after ${w.better} of ${w.rated} resets this week.`
  if (w.trend === 'up') {
    return `${base} That is more often than last week.`
  }
  if (w.trend === 'down') {
    return `${base} Less often than last week. A hard week happens, and it is worth noticing.`
  }
  if (w.trend === 'steady') {
    return `${base} About the same as last week.`
  }
  return base
}
