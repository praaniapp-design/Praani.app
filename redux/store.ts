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
import { billingInitialState } from './billingSlice'
import type { BillingState } from './billingSlice'

const persistConfig = {
  key: 'root',
  version: 5,
  storage: AsyncStorage,
  migrate: async (state: unknown) => {
    if (!state || typeof state !== 'object') return state as never
    const prev = state as { billing?: BillingState }
    if (!prev.billing) {
      return { ...prev, billing: billingInitialState } as never
    }
    return state as never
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
