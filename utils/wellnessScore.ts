import type { DailyCheckin } from '../redux/moodSlice'
import { distinctPracticeDaysInLast7 } from '../engine/dailySessionPicker'
import { isoDay } from '../engine/streakEngine'
import { practiceDayKey } from './practiceDayKey'

export type WellnessScoreBreakdown = {
  score: number
  stressLabel: string | null
  movementMinutesToday: number
  projectedHint: string | null
}

function todayKey(): string {
  return practiceDayKey()
}

function minutesToday(
  completedSessions: { completedAt: string; durationMinutes: number }[]
): number {
  const day = todayKey()
  return completedSessions
    .filter((s) => isoDay(s.completedAt) === day)
    .reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0)
}

/**
 * Glanceable 0–100 score: stress (check-in), practice this week, streak momentum.
 */
export function computeWellnessScore(input: {
  checkins: DailyCheckin[]
  currentStreak: number
  completedSessions: { completedAt: string; durationMinutes: number }[]
}): WellnessScoreBreakdown {
  const today = input.checkins.find((c) => c.date === todayKey())
  const stress = today?.stress
  const days7 = distinctPracticeDaysInLast7(input.completedSessions)
  const movement = minutesToday(input.completedSessions)

  let score = 58
  if (stress != null) {
    score += Math.round((10 - Math.min(10, stress)) * 2.2)
  } else {
    score -= 6
  }
  score += Math.min(7, days7) * 3
  score += Math.min(14, input.currentStreak) * 1.2
  score += Math.min(20, movement) * 0.35
  score = Math.round(Math.min(100, Math.max(22, score)))

  const stressLabel = stress != null ? `Stress: ${stress}/10${today ? ' (check-in)' : ''}` : null

  let projectedHint: string | null = null
  if (stress != null && stress >= 7) {
    projectedHint = 'A 90-second sigh can nudge your score up today'
  } else if (movement < 5 && days7 < 4) {
    projectedHint = 'One short reset adds to your movement today'
  }

  return {
    score,
    stressLabel,
    movementMinutesToday: movement,
    projectedHint,
  }
}
