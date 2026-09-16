/**
 * Wellness Coach slice — manages the user's daily wellness nudge layer.
 *
 * Philosophy:
 *   - Stage is DERIVED (never stored) — computed from dayCompleteDates.length.
 *   - Challenge progress is the source of truth. Auto-completion is detected
 *     in useWellnessCoach by watching completedSessions from yogaSlice.
 *   - dayCompleteDates grows up to 365 entries; old entries are trimmed.
 */
import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { practiceDayKey } from '../utils/practiceDayKey'

export type AvailableMinutes = 2 | 5 | 10 | 20
export type PreferredSlot = 'morning' | 'workday' | 'evening' | 'flex'

export interface ChallengeProgressEntry {
  /** ISO date the challenge was started. */
  startedOn: string
  /** Day numbers (1-based) that have been completed. */
  completedDayNumbers: number[]
}

export interface WellnessCoachState {
  /** Onboarding-collected preference — minutes the user says they have. */
  availableMinutes: AvailableMinutes
  /** Preferred time of day for wellness nudges. */
  preferredSlot: PreferredSlot
  /** True after the wellness-prefs onboarding step is submitted. */
  onboardingPrefsComplete: boolean
  /** Active challenge id, or null if none started. */
  activeChallengeId: string | null
  /** Per-challenge progress entries keyed by challengeId. */
  challengeProgress: Record<string, ChallengeProgressEntry>
  /**
   * Sorted list of practice-day keys ('yyyy-mm-dd') on which the user
   * completed their daily coach activity. Used to derive WellnessStage.
   * Capped at 365 entries.
   */
  dayCompleteDates: string[]
  /** ISO date of the last activity started via the coach strip. */
  lastActivityDate: string | null
}

const initialState: WellnessCoachState = {
  availableMinutes: 5,
  preferredSlot: 'workday',
  onboardingPrefsComplete: false,
  activeChallengeId: null,
  challengeProgress: {},
  dayCompleteDates: [],
  lastActivityDate: null,
}

const MAX_DATES = 365

function addDayComplete(existing: string[], day: string): string[] {
  if (existing.includes(day)) {
    return existing
  }
  const next = [...existing, day]
  return next.length > MAX_DATES ? next.slice(-MAX_DATES) : next
}

const wellnessCoachSlice = createSlice({
  name: 'wellnessCoach',
  initialState,
  reducers: {
    /** Set time/slot preferences from the onboarding step or settings screen. */
    setWellnessPrefs(
      state,
      action: PayloadAction<{
        availableMinutes: AvailableMinutes
        preferredSlot?: PreferredSlot
      }>
    ) {
      state.availableMinutes = action.payload.availableMinutes
      if (action.payload.preferredSlot) {
        state.preferredSlot = action.payload.preferredSlot
      }
      state.onboardingPrefsComplete = true
    },

    /** Begin a challenge (idempotent — re-activating a started challenge is safe). */
    startChallenge(state, action: PayloadAction<{ challengeId: string }>) {
      const { challengeId } = action.payload
      state.activeChallengeId = challengeId
      if (!state.challengeProgress[challengeId]) {
        state.challengeProgress[challengeId] = {
          startedOn: practiceDayKey(),
          completedDayNumbers: [],
        }
      }
    },

    /**
     * Mark a specific challenge day as done.
     * Also records today in dayCompleteDates.
     */
    markChallengeDay(state, action: PayloadAction<{ challengeId: string; dayNumber: number }>) {
      const { challengeId, dayNumber } = action.payload
      const entry = state.challengeProgress[challengeId]
      if (!entry) {
        return
      }
      if (!entry.completedDayNumbers.includes(dayNumber)) {
        entry.completedDayNumbers.push(dayNumber)
      }
      const today = practiceDayKey()
      state.dayCompleteDates = addDayComplete(state.dayCompleteDates, today)
      state.lastActivityDate = today
    },

    /**
     * Mark today's free-form (non-challenge) activity as done.
     * Records today in dayCompleteDates.
     */
    markTodayActivity(state, _action: PayloadAction<{ activityId: string }>) {
      const today = practiceDayKey()
      state.dayCompleteDates = addDayComplete(state.dayCompleteDates, today)
      state.lastActivityDate = today
    },

    /** Hydrate from cloud sync. */
    hydrateWellnessCoach(state, action: PayloadAction<Partial<WellnessCoachState>>) {
      return { ...state, ...action.payload }
    },

    /** Reset to initial on sign-out (practice data is cloud-backed). */
    resetWellnessCoach: () => initialState,
  },
})

export const {
  setWellnessPrefs,
  startChallenge,
  markChallengeDay,
  markTodayActivity,
  hydrateWellnessCoach,
  resetWellnessCoach,
} = wellnessCoachSlice.actions

export default wellnessCoachSlice.reducer
