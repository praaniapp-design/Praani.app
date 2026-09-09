import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { practiceDayKey } from '../utils/practiceDayKey'

export type OnboardingGoal = 'stress' | 'focus' | 'sleep' | 'anxiety' | 'general'
export type PrimaryNeed = 'calm' | 'focus' | 'energy' | 'rest' | 'clarity'
export type SessionMoodEmoji = 'calm' | 'tense' | 'tired' | 'grateful' | 'energized'

export type CheckinReason = 'work' | 'sleep' | 'body' | 'people' | 'overwhelm' | 'unspecified'

export type DailyCheckin = {
  date: string
  mood: number
  energy: number
  stress: number
  primaryNeed: PrimaryNeed
  /** Optional context chips from full check-in */
  reasons?: CheckinReason[]
  /** Mood Flow id prescribed after check-in */
  prescribedFlowId?: string
}

export type SessionMoodLog = {
  date: string
  emoji: SessionMoodEmoji
  modality: 'yoga' | 'breathe' | 'meditate' | 'sound'
}

export interface MoodState {
  onboardingGoal: OnboardingGoal | null
  onboardingExperience: 'beginner' | 'some' | 'regular' | null
  onboardingComplete: boolean
  dailyCheckins: DailyCheckin[]
  sessionMoodLogs: SessionMoodLog[]
}

const initialState: MoodState = {
  onboardingGoal: null,
  onboardingExperience: null,
  onboardingComplete: false,
  dailyCheckins: [],
  sessionMoodLogs: [],
}

function todayKey(): string {
  return practiceDayKey()
}

const moodSlice = createSlice({
  name: 'mood',
  initialState,
  reducers: {
    setOnboardingGoal(state, action: PayloadAction<OnboardingGoal>) {
      state.onboardingGoal = action.payload
    },
    setOnboardingExperience(state, action: PayloadAction<'beginner' | 'some' | 'regular'>) {
      state.onboardingExperience = action.payload
    },
    completeOnboarding(state) {
      state.onboardingComplete = true
    },
    logDailyCheckin(state, action: PayloadAction<Omit<DailyCheckin, 'date'>>) {
      const date = todayKey()
      const idx = state.dailyCheckins.findIndex((c) => c.date === date)
      const entry: DailyCheckin = { date, ...action.payload }
      if (idx >= 0) {
        state.dailyCheckins[idx] = entry
      } else {
        state.dailyCheckins.push(entry)
      }
      if (state.dailyCheckins.length > 90) {
        state.dailyCheckins = state.dailyCheckins.slice(-90)
      }
    },
    logSessionMood(
      state,
      action: PayloadAction<{ emoji: SessionMoodEmoji; modality: SessionMoodLog['modality'] }>
    ) {
      state.sessionMoodLogs.push({ date: todayKey(), ...action.payload })
      if (state.sessionMoodLogs.length > 120) {
        state.sessionMoodLogs = state.sessionMoodLogs.slice(-120)
      }
    },
    resetOnboarding(state) {
      state.onboardingComplete = false
    },
    /** Merge in cloud-synced fields (cross-device sync). */
    hydrate: (state, action: PayloadAction<Partial<MoodState>>) => {
      return { ...state, ...action.payload }
    },
    resetMood: () => initialState,
    /** Clear practice mood data without flipping OnboardingGate back to welcome. */
    resetMoodKeepOnboarding: () => ({
      ...initialState,
      onboardingComplete: true,
    }),
  },
})

export const {
  setOnboardingGoal,
  setOnboardingExperience,
  completeOnboarding,
  logDailyCheckin,
  logSessionMood,
  resetOnboarding,
  resetMood,
  resetMoodKeepOnboarding,
  hydrate: hydrateMood,
} = moodSlice.actions

export default moodSlice.reducer
