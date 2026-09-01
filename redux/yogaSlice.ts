import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { ActiveProgramState, CompletedSession } from '../data/yoga-types'
import type { BadgeId } from '../engine/streakEngine'
import { computeNewBadges, isoDay, nextStreakAfterSession } from '../engine/streakEngine'

export interface YogaState {
  completedSessions: CompletedSession[]
  favoriteCourseIds: string[]
  totalMinutesPracticed: number
  currentStreak: number
  lastPracticeDay: string | null
  badgesEarned: BadgeId[]
  preferredGoals: string[]
  recentCourseIds: string[]
  activeProgram: ActiveProgramState | null
  dailyDismissedDay: string | null
}

const initialState: YogaState = {
  completedSessions: [],
  favoriteCourseIds: [],
  totalMinutesPracticed: 0,
  currentStreak: 0,
  lastPracticeDay: null,
  badgesEarned: [],
  preferredGoals: ['Stress Relief', 'Flexibility'],
  recentCourseIds: [],
  activeProgram: null,
  dailyDismissedDay: null,
}

const yogaSlice = createSlice({
  name: 'yoga',
  initialState,
  reducers: {
    completeSession: (state, action: PayloadAction<CompletedSession>) => {
      if (!Array.isArray(state.badgesEarned)) {
        state.badgesEarned = []
      }
      if (!Array.isArray(state.preferredGoals)) {
        state.preferredGoals = ['Stress Relief', 'Flexibility']
      }
      if (!Array.isArray(state.recentCourseIds)) {
        state.recentCourseIds = []
      }
      if (state.currentStreak == null || typeof state.currentStreak !== 'number') {
        state.currentStreak = 0
      }
      if (state.lastPracticeDay === undefined) {
        state.lastPracticeDay = null
      }

      const session = action.payload
      state.currentStreak = nextStreakAfterSession(
        state.currentStreak,
        state.lastPracticeDay,
        session.completedAt
      )
      state.lastPracticeDay = isoDay(session.completedAt)
      state.completedSessions.push(session)
      state.totalMinutesPracticed += session.durationMinutes

      const newBadges = computeNewBadges(state, session)
      for (const b of newBadges) {
        if (!state.badgesEarned.includes(b)) {
          state.badgesEarned.push(b)
        }
      }

      const cid = session.courseId
      if (session.modality !== 'breathe') {
        state.recentCourseIds = [cid, ...state.recentCourseIds.filter((x) => x !== cid)].slice(0, 8)
      }
    },
    toggleFavorite: (state, action: PayloadAction<string>) => {
      const id = action.payload
      const idx = state.favoriteCourseIds.indexOf(id)
      idx === -1 ? state.favoriteCourseIds.push(id) : state.favoriteCourseIds.splice(idx, 1)
    },
    setPreferredGoals: (state, action: PayloadAction<string[]>) => {
      state.preferredGoals = action.payload
    },
    startProgram: (state, action: PayloadAction<ActiveProgramState['id']>) => {
      const today = isoDay(new Date().toISOString())
      state.activeProgram = {
        id: action.payload,
        startedDay: today,
        completedDays: [],
      }
    },
    completeProgramDay: (state, action: PayloadAction<number>) => {
      if (!state.activeProgram) {
        return
      }
      const key = String(action.payload)
      if (!state.activeProgram.completedDays.includes(key)) {
        state.activeProgram.completedDays.push(key)
      }
    },
    dismissDailyBanner: (state, action: PayloadAction<string>) => {
      state.dailyDismissedDay = action.payload
    },
    /** Merge in cloud-synced fields (cross-device sync). */
    hydrate: (state, action: PayloadAction<Partial<YogaState>>) => {
      return { ...state, ...action.payload }
    },
    resetYoga: () => initialState,
  },
})

export const {
  completeSession,
  toggleFavorite,
  setPreferredGoals,
  startProgram,
  completeProgramDay,
  dismissDailyBanner,
  resetYoga,
  hydrate: hydrateYoga,
} = yogaSlice.actions
export default yogaSlice.reducer
