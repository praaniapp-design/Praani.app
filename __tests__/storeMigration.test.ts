import { billingInitialState } from '../redux/billingSlice'
import { membershipPromptInitialState } from '../redux/membershipPromptSlice'

/**
 * Persist config is version 17 in redux/store.ts.
 * Migration seeds missing keys and clears persisted entitlement flags.
 */
describe('store migration persist v17 expectations', () => {
  it('billingInitialState has the expected entitlement keys', () => {
    expect(billingInitialState).toEqual(
      expect.objectContaining({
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
      })
    )
    expect(Object.keys(billingInitialState).sort()).toEqual(
      [
        'authProvider',
        'bootstrapComplete',
        'deviceWelcomeComplete',
        'displayName',
        'entitlementsChecked',
        'googleReminderDismissed',
        'installId',
        'isPhoneVerified',
        'isPro',
        'lastSyncError',
        'lastSyncedAt',
        'linkedEmail',
        'phoneOtpSkipped',
        'phoneOtpVerifiedPhone',
        'planExpiresAt',
        'reminderMobile',
        'sessionNeedsRecovery',
        'showReminderMobile',
        'username',
        'verifiedPhone',
      ].sort()
    )
  })

  it('membershipPromptInitialState has the expected prompt keys', () => {
    expect(membershipPromptInitialState).toEqual(
      expect.objectContaining({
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
        pendingOpenCheckout: false,
        pendingOpenSignIn: false,
        mobileNudgeDismissedUntil: null,
        mobileNudgeShownCount: 0,
      })
    )
    expect(Object.keys(membershipPromptInitialState).sort()).toEqual(
      [
        'appOpenCount',
        'deferredFirstCompletion',
        'dismissedUntil',
        'firstCompletionShown',
        'homeStripDismissedUntil',
        'lastFirstCompletionLabel',
        'lastShownAt',
        'mobileNudgeDismissedUntil',
        'mobileNudgeShownCount',
        'pendingFirstCompletion',
        'pendingOpenCheckout',
        'pendingOpenSignIn',
        'shownCount',
        'weekShownCount',
        'weekWindowStart',
      ].sort()
    )
  })
})
