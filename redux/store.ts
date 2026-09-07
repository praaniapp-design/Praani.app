import { configureStore } from '@reduxjs/toolkit'
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist'
import AsyncStorage from '@react-native-async-storage/async-storage'

import rootReducer from './rootReducer'
import { journeyInitialState } from './journeySlice'
import { billingInitialState } from './billingSlice'
import { habitsInitialState } from './habitsSlice'
import { syncInitialState } from './syncSlice'
import { membershipPromptInitialState } from './membershipPromptSlice'
import { DEFAULT_CUSTOM_DAILY_FLOW } from '../data/dailyFlowWeek'

const persistConfig = {
  key: 'root',
  version: 14,
  storage: AsyncStorage,
  migrate: async (state: unknown) => {
    if (!state || typeof state !== 'object') {
      return state as never
    }
    const next = state as Record<string, unknown>
    if (!next.billing) {
      next.billing = billingInitialState
    }
    if (!next.sync) {
      next.sync = syncInitialState
    }
    if (!next.journey) {
      next.journey = journeyInitialState
    }
    if (!next.habits) {
      next.habits = habitsInitialState
    }
    if (!next.membershipPrompt) {
      next.membershipPrompt = membershipPromptInitialState
    }
    const daily = next.dailyRoutine
    if (daily && typeof daily === 'object') {
      const dr = daily as Record<string, unknown>
      if (dr.dailyFlowMode == null) {
        dr.dailyFlowMode = 'suggested'
      }
      if (!Array.isArray(dr.customDailyFlowSteps)) {
        dr.customDailyFlowSteps = DEFAULT_CUSTOM_DAILY_FLOW
      }
      if (typeof dr.dailyFlowPathName !== 'string' || !dr.dailyFlowPathName) {
        dr.dailyFlowPathName = 'My daily flow'
      }
      if (dr.dailyFlowTemplateId === undefined) {
        dr.dailyFlowTemplateId = null
      }
    }
    return next as never
  },
}

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
})
export type RootState = ReturnType<typeof rootReducer>
export type AppDispatch = typeof store.dispatch
export const persistor = persistStore(store)
