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
import type { WellnessCoachState } from './wellnessCoachSlice'

const wellnessCoachInitialState: WellnessCoachState = {
  availableMinutes: 5,
  preferredSlot: 'workday',
  onboardingPrefsComplete: false,
  activeChallengeId: null,
  challengeProgress: {},
  dayCompleteDates: [],
  lastActivityDate: null,
}

/** Drop entitlement flags from the persisted blob so cold start always re-fetches. */
function stripPersistedEntitlements(raw: string): string {
  try {
    const parsed = JSON.parse(raw) as { billing?: Record<string, unknown> }
    if (parsed?.billing && typeof parsed.billing === 'object') {
      parsed.billing.isPro = false
      parsed.billing.planExpiresAt = null
      parsed.billing.entitlementsChecked = false
      return JSON.stringify(parsed)
    }
  } catch {
    // keep original
  }
  return raw
}

const entitlementSafeStorage = {
  getItem: async (key: string) => {
    const value = await AsyncStorage.getItem(key)
    return value == null ? value : stripPersistedEntitlements(value)
  },
  setItem: async (key: string, value: string) =>
    AsyncStorage.setItem(key, stripPersistedEntitlements(value)),
  removeItem: (key: string) => AsyncStorage.removeItem(key),
}

const persistConfig = {
  key: 'root',
  version: 17,
  storage: entitlementSafeStorage,
  migrate: async (state: unknown) => {
    if (!state || typeof state !== 'object') {
      return state as never
    }
    const next = state as Record<string, unknown>
    if (!next.billing) {
      next.billing = billingInitialState
    } else if (typeof next.billing === 'object') {
      const billing = next.billing as Record<string, unknown>
      billing.isPro = false
      billing.planExpiresAt = null
      billing.entitlementsChecked = false
      if (billing.deviceWelcomeComplete == null) {
        // Upgrades: if they already finished mood onboarding, treat install as welcomed.
        const mood = next.mood as { onboardingComplete?: boolean } | undefined
        billing.deviceWelcomeComplete = Boolean(mood?.onboardingComplete)
      }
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
    } else {
      const mp = next.membershipPrompt as Record<string, unknown>
      if (mp.pendingOpenSignIn == null) {
        mp.pendingOpenSignIn = false
      }
    }
    // v17: add wellnessCoach slice
    if (!next.wellnessCoach) {
      next.wellnessCoach = wellnessCoachInitialState
    } else {
      const wc = next.wellnessCoach as Record<string, unknown>
      if (wc.availableMinutes == null) {
        wc.availableMinutes = 5
      }
      if (wc.preferredSlot == null) {
        wc.preferredSlot = 'workday'
      }
      if (wc.onboardingPrefsComplete == null) {
        wc.onboardingPrefsComplete = false
      }
      if (wc.activeChallengeId === undefined) {
        wc.activeChallengeId = null
      }
      if (!wc.challengeProgress || typeof wc.challengeProgress !== 'object') {
        wc.challengeProgress = {}
      }
      if (!Array.isArray(wc.dayCompleteDates)) {
        wc.dayCompleteDates = []
      }
      if (wc.lastActivityDate === undefined) {
        wc.lastActivityDate = null
      }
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
