import type { CompletedSession } from '../data/yoga-types'
import { practiceDayKey } from '../utils/practiceDayKey'
import { distinctPracticeDaysInLast7 } from './dailySessionPicker'

export type BadgeId =
  | 'first_session'
  | 'first_breathe'
  | 'first_sound'
  | 'streak_3'
  | 'streak_7'
  | 'streak_14'
  | 'streak_30'
  | 'minutes_60'
  | 'minutes_100'
  | 'minutes_300'
  | 'poses_10_unique'
  | 'program_complete'
  | 'practice_4_of_7'

export const BADGE_LABELS: Record<BadgeId, string> = {
  first_session: 'First session',
  first_breathe: 'First breathwork',
  first_sound: 'Sound explorer',
  streak_3: '3-day streak',
  streak_7: '7-day streak',
  streak_14: '14-day streak',
  streak_30: '30-day streak',
  minutes_60: '60 minutes practiced',
  minutes_100: '100 minutes practiced',
  minutes_300: '300 minutes practiced',
  poses_10_unique: '10 unique poses',
  program_complete: 'Program graduate',
  practice_4_of_7: '4 days this week',
}

type BadgeStateSlice = {
  badgesEarned: BadgeId[]
  completedSessions: { completedAt: string; modality?: CompletedSession['modality'] }[]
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
  if (!earned.has('first_breathe') && session.modality === 'breathe') {
    next.push('first_breathe')
    earned.add('first_breathe')
  }
  if (!earned.has('streak_3') && state.currentStreak >= 3) {
    next.push('streak_3')
    earned.add('streak_3')
  }
  if (!earned.has('streak_7') && state.currentStreak >= 7) {
    next.push('streak_7')
    earned.add('streak_7')
  }
  if (!earned.has('streak_14') && state.currentStreak >= 14) {
    next.push('streak_14')
    earned.add('streak_14')
  }
  if (!earned.has('streak_30') && state.currentStreak >= 30) {
    next.push('streak_30')
    earned.add('streak_30')
  }
  if (!earned.has('minutes_60') && minutesTotal >= 60) {
    next.push('minutes_60')
    earned.add('minutes_60')
  }
  if (!earned.has('minutes_100') && minutesTotal >= 100) {
    next.push('minutes_100')
    earned.add('minutes_100')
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

/** Practice calendar day (Asia/Kolkata) for a stored UTC ISO timestamp. */
export function isoDay(iso: string): string {
  return practiceDayKey(iso)
}

export function nextStreakAfterSession(
  prevStreak: number,
  lastDay: string | null,
  completedAtIso: string
): number {
  const day = isoDay(completedAtIso)
  if (!lastDay) {
    return 1
  }

  if (lastDay === day) {
    return prevStreak
  }

  const prev = new Date(lastDay + 'T12:00:00Z')
  const cur = new Date(day + 'T12:00:00Z')
  const diffDays = Math.round((cur.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 1) {
    return prevStreak + 1
  }
  if (diffDays === 0) {
    return prevStreak
  }
  return 1
}
