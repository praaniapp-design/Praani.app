import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { EntitlementSnapshot } from '../services/billing/entitlementSync'

export interface BillingState {
  isPro: boolean
  planExpiresAt: number | null
  lastSyncedAt: number | null
  bootstrapComplete: boolean
  linkedEmail: string | null
  username: string | null
  displayName: string | null
  installId: string | null
  lastSyncError: string | null
}

const initialState: BillingState = {
  isPro: false,
  planExpiresAt: null,
  lastSyncedAt: null,
  bootstrapComplete: false,
  linkedEmail: null,
  username: null,
  displayName: null,
  installId: null,
  lastSyncError: null,
}

const billingSlice = createSlice({
  name: 'billing',
  initialState,
  reducers: {
    setEntitlements(state, action: PayloadAction<EntitlementSnapshot>) {
      state.isPro = action.payload.isPro
      state.planExpiresAt = action.payload.planExpiresAt
      state.linkedEmail = action.payload.linkedEmail
      if (action.payload.username) {
        state.username = action.payload.username
      }
      if (action.payload.fullName) {
        state.displayName = action.payload.fullName
      }
      state.lastSyncedAt = Date.now()
      state.lastSyncError = null
    },
    setBootstrapComplete(state, action: PayloadAction<boolean>) {
      state.bootstrapComplete = action.payload
    },
    setInstallId(state, action: PayloadAction<string | null>) {
      state.installId = action.payload
    },
    setDisplayName(state, action: PayloadAction<string | null>) {
      state.displayName = action.payload
    },
    setUsername(state, action: PayloadAction<string | null>) {
      state.username = action.payload
    },
    setSyncError(state, action: PayloadAction<string | null>) {
      state.lastSyncError = action.payload
    },
    resetBilling: () => initialState,
  },
})

export const {
  setEntitlements,
  setBootstrapComplete,
  setInstallId,
  setDisplayName,
  setUsername,
  setSyncError,
  resetBilling,
} = billingSlice.actions

export const billingInitialState: BillingState = { ...initialState }

export default billingSlice.reducer
