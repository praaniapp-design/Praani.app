/**
 * useWellnessCoach — derives the current wellness coaching state from Redux.
 *
 * Auto-completion detection:
 *   Watches yogaSlice.completedSessions and automatically marks the challenge
 *   day (or free-form daily activity) done when the matching session appears.
 *   No "Mark done" button required — completion is detected on return to Home.
 *
 * Stage derivation (never stored, always computed):
 *   foundation  < 10 dayCompleteDates
 *   momentum    10–24
 *   routine     25–44
 *   depth       ≥ 45
 */
import { useEffect, useMemo } from 'react'
import { useAppDispatch } from './useAppDispatch'
import { useAppSelector } from './useAppSelector'
import { practiceDayKey } from '../utils/practiceDayKey'
import {
  getChallengeById,
  getTodayFreeActivity,
  type CoachActivity,
  type WellnessStage,
} from '../data/wellnessChallenges'
import { markChallengeDay, markTodayActivity, startChallenge } from '../redux/wellnessCoachSlice'

// ─── Stage derivation ────────────────────────────────────────────────────────

export function deriveWellnessStage(completedDayCount: number): WellnessStage {
  if (completedDayCount >= 45) {
    return 'depth'
  }
  if (completedDayCount >= 25) {
    return 'routine'
  }
  if (completedDayCount >= 10) {
    return 'momentum'
  }
  return 'foundation'
}

// ─── Completion copy (rotates by days-complete count) ────────────────────────

const COMPLETION_COPY = [
  { headline: 'Done for today.', sub: "You showed up. That's the whole job." },
  { headline: 'Two minutes, kept.', sub: 'Small and consistent beats big and rare.' },
  { headline: 'Good.', sub: 'The day is already a little different.' },
  { headline: 'Complete.', sub: "That's what building a habit looks like." },
  { headline: 'Done.', sub: "Tomorrow's version of you will notice." },
] as const

export type CompletionCopy = (typeof COMPLETION_COPY)[number]

export function getCompletionCopy(completedDayCount: number): CompletionCopy {
  return COMPLETION_COPY[completedDayCount % COMPLETION_COPY.length]!
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useWellnessCoach() {
  const dispatch = useAppDispatch()

  const {
    dayCompleteDates,
    activeChallengeId,
    challengeProgress,
    availableMinutes,
    preferredSlot,
    onboardingPrefsComplete,
  } = useAppSelector((s) => s.wellnessCoach)

  const completedSessions = useAppSelector((s) => s.yoga.completedSessions)

  // ── Derived values ────────────────────────────────────────────────────────

  const today = useMemo(() => practiceDayKey(), [])
  const stage = useMemo(() => deriveWellnessStage(dayCompleteDates.length), [dayCompleteDates])
  const isTodayComplete = useMemo(() => dayCompleteDates.includes(today), [dayCompleteDates, today])
  const completionCopy = useMemo(
    () => getCompletionCopy(dayCompleteDates.length),
    [dayCompleteDates.length]
  )

  // ── Active challenge state ────────────────────────────────────────────────

  const activeChallenge = useMemo(
    () => (activeChallengeId ? getChallengeById(activeChallengeId) ?? null : null),
    [activeChallengeId]
  )

  const challengeEntry = useMemo(
    () => (activeChallengeId ? challengeProgress[activeChallengeId] ?? null : null),
    [activeChallengeId, challengeProgress]
  )

  const challengeCompleted = useMemo(() => {
    if (!activeChallenge || !challengeEntry) {
      return false
    }
    return challengeEntry.completedDayNumbers.length >= activeChallenge.durationDays
  }, [activeChallenge, challengeEntry])

  /** The current (next-to-complete) challenge day, or null if done/none. */
  const challengeCurrentDay = useMemo(() => {
    if (!activeChallenge || !challengeEntry || challengeCompleted) {
      return null
    }
    const nextDayNumber = challengeEntry.completedDayNumbers.length + 1
    return activeChallenge.days.find((d) => d.dayNumber === nextDayNumber) ?? null
  }, [activeChallenge, challengeEntry, challengeCompleted])

  /** True when today's challenge day is already recorded as done. */
  const challengeDayComplete = useMemo(() => {
    if (!challengeCurrentDay || !challengeEntry) {
      return false
    }
    return challengeEntry.completedDayNumbers.includes(challengeCurrentDay.dayNumber)
  }, [challengeCurrentDay, challengeEntry])

  // ── Today's activity (challenge OR free-form) ─────────────────────────────

  const todayActivity = useMemo((): CoachActivity => {
    if (challengeCurrentDay && !challengeCompleted) {
      return challengeCurrentDay.activity
    }
    return getTodayFreeActivity()
  }, [challengeCurrentDay, challengeCompleted])

  // ── Auto-completion detection ─────────────────────────────────────────────
  // When completedSessions gains a matching entry for today's activity,
  // automatically dispatch the appropriate completion action.
  // The effect is idempotent — already-complete days are no-ops.

  useEffect(() => {
    if (isTodayComplete) {
      return
    }

    const todayKey = practiceDayKey()
    const sessionCompleted = completedSessions.some((s) => {
      if (practiceDayKey(s.completedAt) !== todayKey) {
        return false
      }
      return (
        s.modality === todayActivity.completionModality &&
        s.courseId === todayActivity.completionCourseId
      )
    })

    if (!sessionCompleted) {
      return
    }

    if (activeChallengeId && challengeCurrentDay && !challengeDayComplete) {
      dispatch(
        markChallengeDay({
          challengeId: activeChallengeId,
          dayNumber: challengeCurrentDay.dayNumber,
        })
      )
    } else if (!activeChallengeId) {
      dispatch(markTodayActivity({ activityId: todayActivity.id }))
    }
  }, [
    completedSessions,
    isTodayComplete,
    todayActivity,
    activeChallengeId,
    challengeCurrentDay,
    challengeDayComplete,
    dispatch,
  ])

  // ── Action helpers ────────────────────────────────────────────────────────

  const handleStartChallenge = (challengeId: string) => {
    dispatch(startChallenge({ challengeId }))
  }

  return {
    // State
    stage,
    todayActivity,
    isTodayComplete,
    completionCopy,
    activeChallenge,
    challengeEntry,
    challengeCurrentDay,
    challengeCompleted,
    challengeDayComplete,
    dayCompleteDates,
    availableMinutes,
    preferredSlot,
    onboardingPrefsComplete,
    // Actions
    handleStartChallenge,
  }
}
