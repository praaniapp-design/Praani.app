import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { EntitlementSnapshot } from '../services/billing/entitlementSync'

export interface BillingState {
  isPro: boolean
  planExpiresAt: number | null
  lastSyncedAt: number | null
  bootstrapComplete: boolean
  /**
   * True once entitlements were fetched in THIS session (never persisted). While false the
   * plan is unknown, so content gates stay open instead of locking a member out.
   */
  entitlementsChecked: boolean
  /** Device-local: welcome wizard finished on this install. */
  deviceWelcomeComplete: boolean
  linkedEmail: string | null
  username: string | null
  displayName: string | null
  installId: string | null
  lastSyncError: string | null
  /** Last mobile that completed MSG91 OTP (10 digits). */
  phoneOtpVerifiedPhone: string | null
  /** User skipped OTP during onboarding — must verify at subscription. */
  phoneOtpSkipped: boolean
  /**
   * True when a real Supabase member session has been created (loginMemberWithOtp / registerMember).
   * Persists via redux-persist/AsyncStorage until explicit sign-out.
   * Once true — OTP is never asked again on this device.
   */
  isPhoneVerified: boolean
  /**
   * The verified 10-digit phone number tied to the active member session.
   * Survives restarts; cleared only on resetBilling (sign-out).
   */
  verifiedPhone: string | null
  /**
   * Set true when bootstrap fails to establish any Supabase session.
   * Triggers a recovery prompt to re-verify mobile.
   */
  sessionNeedsRecovery: boolean
  /** google when the live session is Google OAuth. */
  authProvider: 'google' | 'phone' | null
  /** One skippable prompt after the first Google sign-in. */
  showReminderMobile: boolean
  googleReminderDismissed: boolean
  reminderMobile: string | null
}

const initialState: BillingState = {
  isPro: false,
  planExpiresAt: null,
  lastSyncedAt: null,
  bootstrapComplete: false,
  entitlementsChecked: false,
  deviceWelcomeComplete: false,
  linkedEmail: null,
  username: null,
  displayName: null,
  installId: null,
  lastSyncError: null,
  phoneOtpVerifiedPhone: null,
  phoneOtpSkipped: false,
  isPhoneVerified: false,
  verifiedPhone: null,
  sessionNeedsRecovery: false,
  authProvider: null,
  showReminderMobile: false,
  googleReminderDismissed: false,
  reminderMobile: null,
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
      state.entitlementsChecked = true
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
    markDeviceWelcomeComplete(state) {
      state.deviceWelcomeComplete = true
    },
    markPhoneOtpVerified(state, action: PayloadAction<string>) {
      const phone = String(action.payload ?? '')
        .replace(/\D/g, '')
        .slice(-10)
      state.phoneOtpVerifiedPhone = phone || null
      state.phoneOtpSkipped = false
      if (phone) {
        state.username = phone
      }
    },
    /**
     * Atomic identity write after OTP — username + verified phone + clear skip.
     * Prefer this over separate setUsername + markPhoneOtpVerified.
     */
    setVerifiedIdentity(state, action: PayloadAction<{ phone: string; name?: string | null }>) {
      const phone = String(action.payload.phone ?? '')
        .replace(/\D/g, '')
        .slice(-10)
      state.phoneOtpVerifiedPhone = phone || null
      state.phoneOtpSkipped = false
      if (phone) {
        state.username = phone
      }
      const name = action.payload.name
      if (name != null && String(name).trim()) {
        state.displayName = String(name).trim()
      }
    },
    /**
     * Called after loginMemberWithOtp or registerMember succeeds.
     * Marks a real Supabase member session as active — OTP never required again on this device.
     */
    setMemberSessionActive(state, action: PayloadAction<{ phone: string; name?: string | null }>) {
      const phone = String(action.payload.phone ?? '')
        .replace(/\D/g, '')
        .slice(-10)
      state.isPhoneVerified = true
      state.verifiedPhone = phone || null
      state.phoneOtpVerifiedPhone = phone || null
      state.phoneOtpSkipped = false
      state.sessionNeedsRecovery = false
      if (phone) {
        state.username = phone
      }
      const name = action.payload.name
      if (name != null && String(name).trim()) {
        state.displayName = String(name).trim()
      }
    },
    setSessionNeedsRecovery(state, action: PayloadAction<boolean>) {
      state.sessionNeedsRecovery = action.payload
    },
    setGoogleMember(
      state,
      action: PayloadAction<{ email?: string | null; name?: string | null; needsMobile?: boolean }>
    ) {
      state.authProvider = 'google'
      state.isPhoneVerified = true
      state.sessionNeedsRecovery = false
      const email = action.payload.email?.trim()
      if (email) state.linkedEmail = email
      const name = action.payload.name?.trim()
      if (name) state.displayName = name
      const ask = Boolean(action.payload.needsMobile) && !state.googleReminderDismissed
      state.showReminderMobile = ask
    },
    dismissGoogleReminder(state) {
      state.googleReminderDismissed = true
      state.showReminderMobile = false
    },
    rememberGoogleMobile(state, action: PayloadAction<string>) {
      const phone = String(action.payload ?? '')
        .replace(/\D/g, '')
        .slice(-10)
      state.reminderMobile = phone || null
      state.showReminderMobile = false
      state.googleReminderDismissed = true
      if (phone) {
        state.username = phone
        state.verifiedPhone = phone
        state.phoneOtpVerifiedPhone = phone
      }
    },
    markPhoneOtpSkipped(state) {
      state.phoneOtpSkipped = true
      state.phoneOtpVerifiedPhone = null
    },
    clearPhoneOtpFlags(state) {
      state.phoneOtpVerifiedPhone = null
      state.phoneOtpSkipped = false
    },
    /** Clears membership session flags; replays welcome on sign out. */
    resetBilling(state) {
      return {
        ...initialState,
        bootstrapComplete: true,
        entitlementsChecked: true,
        installId: state.installId,
      }
    },
    // Legacy alias kept for back-compat with old persist snapshots
    markMemberSessionActive(state, action: PayloadAction<{ phone: string; name?: string | null }>) {
      const phone = String(action.payload.phone ?? '')
        .replace(/\D/g, '')
        .slice(-10)
      state.isPhoneVerified = true
      state.verifiedPhone = phone || null
      state.phoneOtpVerifiedPhone = phone || null
      state.phoneOtpSkipped = false
      state.sessionNeedsRecovery = false
      if (phone) {
        state.username = phone
      }
      const name = action.payload.name
      if (name != null && String(name).trim()) {
        state.displayName = String(name).trim()
      }
    },
  },
})

export const {
  setEntitlements,
  setBootstrapComplete,
  setInstallId,
  setDisplayName,
  setUsername,
  setSyncError,
  markDeviceWelcomeComplete,
  markPhoneOtpVerified,
  setVerifiedIdentity,
  setMemberSessionActive,
  markMemberSessionActive,
  setSessionNeedsRecovery,
  setGoogleMember,
  dismissGoogleReminder,
  rememberGoogleMobile,
  markPhoneOtpSkipped,
  clearPhoneOtpFlags,
  resetBilling,
} = billingSlice.actions

export const billingInitialState: BillingState = { ...initialState }

export default billingSlice.reducer
