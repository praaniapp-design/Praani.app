import { billingInitialState } from '../redux/billingSlice'
import { membershipPromptInitialState } from '../redux/membershipPromptSlice'

/**
 * Persist config is version 16 in redux/store.ts.
 * Migration seeds missing keys and clears persisted entitlement flags.
 */
describe('store migration persist v16 expectations', () => {
  it('billingInitialState has the expected entitlement keys', () => {
    expect(billingInitialState).toEqual(
      expect.objectContaining({
        isPro: false,
        planExpiresAt: null,
        lastSyncedAt: null,
        bootstrapComplete: false,
        deviceWelcomeComplete: false,
        linkedEmail: null,
        username: null,
        displayName: null,
        installId: null,
        lastSyncError: null,
      })
    )
    expect(Object.keys(billingInitialState).sort()).toEqual(
      [
        'bootstrapComplete',
        'deviceWelcomeComplete',
        'displayName',
        'installId',
        'isPro',
        'lastSyncError',
        'lastSyncedAt',
        'linkedEmail',
        'planExpiresAt',
        'username',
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
      })
    )
    expect(Object.keys(membershipPromptInitialState).sort()).toEqual(
      [
        'appOpenCount',
        'dismissedUntil',
        'firstCompletionShown',
        'homeStripDismissedUntil',
        'lastFirstCompletionLabel',
        'lastShownAt',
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
