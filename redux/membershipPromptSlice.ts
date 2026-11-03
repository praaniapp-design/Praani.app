import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { resolvePhoneTrust } from '../services/billing/phoneTrust'

export type MembershipPromptState = {
  lastShownAt: number | null
  shownCount: number
  /** Week window start (ms) for weekly cap */
  weekWindowStart: number | null
  weekShownCount: number
  dismissedUntil: number | null
  firstCompletionShown: boolean
  homeStripDismissedUntil: number | null
  appOpenCount: number
  pendingFirstCompletion: boolean
  lastFirstCompletionLabel: string | null
  /** Soft-done chose Another Moment — show invite once on next Home. */
  deferredFirstCompletion: boolean
  pendingOpenCheckout: boolean
  /** After onboarding — open membership sign-in (mobile OTP). */
  pendingOpenSignIn: boolean
  /**
   * Mobile verification nudge strip — shown periodically for unverified users.
   * Tracks the last time the nudge strip was dismissed.
   */
  mobileNudgeDismissedUntil: number | null
  /** How many times the mobile nudge has been shown total (controls escalation text). */
  mobileNudgeShownCount: number
}

export const membershipPromptInitialState: MembershipPromptState = {
  lastShownAt: null,
  shownCount: 0,
  weekWindowStart: null,
  weekShownCount: 0,
  dismissedUntil: null,
  firstCompletionShown: false,
  homeStripDismissedUntil: null,
  appOpenCount: 0,
  pendingFirstCompletion: false,
  lastFirstCompletionLabel: null,
  deferredFirstCompletion: false,
  pendingOpenCheckout: false,
  pendingOpenSignIn: false,
  mobileNudgeDismissedUntil: null,
  mobileNudgeShownCount: 0,
}

const SIX_HOURS_MS = 6 * 60 * 60 * 1000
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

const membershipPromptSlice = createSlice({
  name: 'membershipPrompt',
  initialState: membershipPromptInitialState,
  reducers: {
    recordAppOpen(state) {
      state.appOpenCount += 1
    },
    recordPaywallShown(state) {
      const now = Date.now()
      state.lastShownAt = now
      state.shownCount += 1
      if (!state.weekWindowStart || now - state.weekWindowStart > WEEK_MS) {
        state.weekWindowStart = now
        state.weekShownCount = 1
      } else {
        state.weekShownCount += 1
      }
    },
    dismissPaywall(state, action: PayloadAction<{ hours?: number } | undefined>) {
      const hours = action.payload?.hours ?? 6
      state.dismissedUntil = Date.now() + hours * 60 * 60 * 1000
    },
    dismissHomeStrip(state) {
      state.homeStripDismissedUntil = Date.now() + SEVEN_DAYS_MS
    },
    queueFirstCompletion(state, action: PayloadAction<{ label: string }>) {
      if (state.firstCompletionShown) {
        return
      }
      state.deferredFirstCompletion = false
      state.pendingFirstCompletion = true
      // Keep a specific Moment title if already set (avoid "Session complete" overwrite).
      if (!state.lastFirstCompletionLabel) {
        state.lastFirstCompletionLabel = action.payload.label
      }
    },
    /** After soft done → Another Moment: invite once when Home mounts. */
    markFirstCompletionDeferred(state, action: PayloadAction<{ label: string }>) {
      if (state.firstCompletionShown) {
        return
      }
      state.deferredFirstCompletion = true
      state.pendingFirstCompletion = false
      if (!state.lastFirstCompletionLabel) {
        state.lastFirstCompletionLabel = action.payload.label
      }
    },
    releaseDeferredFirstCompletion(state) {
      if (state.firstCompletionShown || !state.deferredFirstCompletion) {
        return
      }
      state.deferredFirstCompletion = false
      state.pendingFirstCompletion = true
    },
    clearFirstCompletion(state) {
      state.pendingFirstCompletion = false
      state.deferredFirstCompletion = false
      state.firstCompletionShown = true
      state.lastFirstCompletionLabel = null
    },
    requestOpenCheckout(state) {
      state.pendingOpenCheckout = true
      state.pendingOpenSignIn = false
    },
    clearOpenCheckout(state) {
      state.pendingOpenCheckout = false
    },
    requestOpenSignIn(state) {
      state.pendingOpenSignIn = true
      state.pendingOpenCheckout = false
    },
    clearOpenSignIn(state) {
      state.pendingOpenSignIn = false
    },
    dismissMobileNudge(state, action: PayloadAction<{ hours?: number } | undefined>) {
      const hours = action.payload?.hours ?? 24
      state.mobileNudgeDismissedUntil = Date.now() + hours * 60 * 60 * 1000
      state.mobileNudgeShownCount += 1
    },
    resetMembershipPrompts() {
      return membershipPromptInitialState
    },
  },
})

export const {
  recordAppOpen,
  recordPaywallShown,
  dismissPaywall,
  dismissHomeStrip,
  queueFirstCompletion,
  markFirstCompletionDeferred,
  releaseDeferredFirstCompletion,
  clearFirstCompletion,
  requestOpenCheckout,
  clearOpenCheckout,
  requestOpenSignIn,
  clearOpenSignIn,
  dismissMobileNudge,
  resetMembershipPrompts,
} = membershipPromptSlice.actions

export function selectCanShowPaywall(state: { membershipPrompt: MembershipPromptState }): boolean {
  const p = state.membershipPrompt
  const now = Date.now()
  if (p.dismissedUntil != null && now < p.dismissedUntil) {
    return false
  }
  if (p.lastShownAt != null && now - p.lastShownAt < SIX_HOURS_MS) {
    return false
  }
  const weekStart = p.weekWindowStart
  if (weekStart != null && now - weekStart <= WEEK_MS && p.weekShownCount >= 3) {
    return false
  }
  return true
}

export function selectShowHomeStrip(state: {
  membershipPrompt: MembershipPromptState
  billing: { isPro: boolean }
  yoga?: { completedSessions?: unknown[] }
}): boolean {
  if (state.billing.isPro) {
    return false
  }
  const p = state.membershipPrompt
  // Never cold-Home commerce — need ≥1 practice (or soft-invite already shown once)
  const practiced =
    p.firstCompletionShown || (state.yoga?.completedSessions?.length ?? 0) >= 1
  if (!practiced) {
    return false
  }
  if (p.appOpenCount < 2) {
    return false
  }
  if (p.homeStripDismissedUntil != null && Date.now() < p.homeStripDismissedUntil) {
    return false
  }
  return true
}

/**
 * Show mobile verify nudge strip when:
 *   - Not Pro
 *   - Phone is NOT verified (isPhoneVerified = false)
 *   - Either never dismissed OR dismissal has expired
 *   - At least 1 app open (user has had a chance to onboard)
 */
export function selectShowMobileNudge(state: {
  membershipPrompt: MembershipPromptState
  billing: {
    isPro: boolean
    isPhoneVerified?: boolean
    phoneOtpVerifiedPhone?: string | null
    verifiedPhone?: string | null
    username?: string | null
    phoneOtpSkipped?: boolean | null
    authProvider?: 'google' | 'phone' | null
  }
}): boolean {
  if (state.billing.isPro) {
    return false
  }
  if (state.billing.authProvider === 'google') {
    return false
  }
  // Same trust rule as Pay / content gates — never nudge once this install is trusted.
  if (resolvePhoneTrust(state.billing).isTrustedOnThisInstall) {
    return false
  }
  const p = state.membershipPrompt
  if (p.appOpenCount < 1) {
    return false
  }
  if (p.mobileNudgeDismissedUntil != null && Date.now() < p.mobileNudgeDismissedUntil) {
    return false
  }
  return true
}

export default membershipPromptSlice.reducer
