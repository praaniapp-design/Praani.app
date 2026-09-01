import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

/**
 * Bookkeeping for cross-device cloud sync (Supabase `user_app_state`).
 * Not synced itself — purely local metadata so the sync engine knows
 * whether the cloud copy of a slice is newer than what this device last
 * pushed (avoids clobbering fresh local changes with stale cloud data).
 */
export interface SyncState {
  /** ISO timestamps of the last successful push per slice name. */
  lastPushedAt: Record<string, string>
  /** ISO timestamps of the last successful pull per slice name. */
  lastPulledAt: Record<string, string>
  status: 'idle' | 'syncing' | 'error'
  lastError: string | null
  /** Supabase user id this data was last synced for (detects account switches). */
  lastSyncedUserId: string | null
}

const initialState: SyncState = {
  lastPushedAt: {},
  lastPulledAt: {},
  status: 'idle',
  lastError: null,
  lastSyncedUserId: null,
}

const syncSlice = createSlice({
  name: 'sync',
  initialState,
  reducers: {
    setSyncStatus(state, action: PayloadAction<SyncState['status']>) {
      state.status = action.payload
      if (action.payload !== 'error') {
        state.lastError = null
      }
    },
    setSyncError(state, action: PayloadAction<string | null>) {
      state.status = action.payload ? 'error' : 'idle'
      state.lastError = action.payload
    },
    markPushed(state, action: PayloadAction<{ slice: string; at: string }>) {
      state.lastPushedAt[action.payload.slice] = action.payload.at
    },
    markPulled(state, action: PayloadAction<{ slice: string; at: string }>) {
      state.lastPulledAt[action.payload.slice] = action.payload.at
    },
    setLastSyncedUserId(state, action: PayloadAction<string | null>) {
      if (state.lastSyncedUserId !== action.payload) {
        // Account changed (e.g. linked a new identity) — clear bookkeeping
        // so the next pull is treated as a fresh sync for this user.
        state.lastPushedAt = {}
        state.lastPulledAt = {}
      }
      state.lastSyncedUserId = action.payload
    },
    resetSync: () => initialState,
  },
})

export const {
  setSyncStatus,
  setSyncError,
  markPushed,
  markPulled,
  setLastSyncedUserId,
  resetSync,
} = syncSlice.actions

export const syncInitialState: SyncState = { ...initialState }

export default syncSlice.reducer
