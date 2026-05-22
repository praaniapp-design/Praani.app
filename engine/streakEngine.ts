import type { CompletedSession } from '../data/yoga-types'
import { distinctPracticeDaysInLast7 } from './dailySessionPicker'

export type BadgeId =
  | 'first_session'
  | 'streak_3'
  | 'streak_7'
  | 'streak_30'
  | 'minutes_60'
  | 'minutes_300'
  | 'poses_10_unique'
  | 'program_complete'
  | 'practice_4_of_7'

type BadgeStateSlice = {
  badgesEarned: BadgeId[]
  completedSessions: { completedAt: string }[]
  totalMinutesPracticed: number
  currentStreak: number
}

export function computeNewBadges(state: BadgeStateSlice, session: CompletedSession): BadgeId[] {
  const earned = new Set(state.badgesEarned)
  const next: BadgeId[] = []

  const sessionCount = state.completedSessions.length
  const minutesTotal = state.totalMinutesPracticed

  if (!earned.has('first_session') && sessionCount === 1) {
    next.push('first_session')
    earned.add('first_session')
  }
  if (!earned.has('streak_3') && state.currentStreak >= 3) {
    next.push('streak_3')
    earned.add('streak_3')
  }
  if (!earned.has('streak_7') && state.currentStreak >= 7) {
    next.push('streak_7')
    earned.add('streak_7')
  }
  if (!earned.has('streak_30') && state.currentStreak >= 30) {
    next.push('streak_30')
    earned.add('streak_30')
  }
  if (!earned.has('minutes_60') && minutesTotal >= 60) {
    next.push('minutes_60')
    earned.add('minutes_60')
  }
  if (!earned.has('minutes_300') && minutesTotal >= 300) {
    next.push('minutes_300')
    earned.add('minutes_300')
  }
  if (!earned.has('poses_10_unique') && (session.uniquePoseSlugs ?? 0) >= 10) {
    next.push('poses_10_unique')
    earned.add('poses_10_unique')
  }
  if (!earned.has('program_complete') && session.programCompleted) {
    next.push('program_complete')
    earned.add('program_complete')
  }
  if (!earned.has('practice_4_of_7') && distinctPracticeDaysInLast7(state.completedSessions) >= 4) {
    next.push('practice_4_of_7')
    earned.add('practice_4_of_7')
  }

  return next
}

/** ISO date (UTC) yyyy-mm-dd */
export function isoDay(iso: string): string {
  return iso.slice(0, 10)
}

export function nextStreakAfterSession(
  prevStreak: number,
  lastDay: string | null,
  completedAtIso: string
): number {
  const day = isoDay(completedAtIso)
  if (!lastDay) return 1

  if (lastDay === day) return prevStreak

  const prev = new Date(lastDay + 'T12:00:00Z')
  const cur = new Date(day + 'T12:00:00Z')
  const diffDays = Math.round((cur.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 1) return prevStreak + 1
  if (diffDays === 0) return prevStreak
  return 1
}
