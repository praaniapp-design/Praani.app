import { billingInitialState } from '../redux/billingSlice'
import { membershipPromptInitialState } from '../redux/membershipPromptSlice'

/**
 * Persist config is version 14 in redux/store.ts.
 * Migration seeds missing `billing` / `membershipPrompt` from these initial states.
 */
describe('store migration persist v14 expectations', () => {
  it('billingInitialState has the expected entitlement keys', () => {
    expect(billingInitialState).toEqual(
      expect.objectContaining({
        isPro: false,
        planExpiresAt: null,
        lastSyncedAt: null,
        bootstrapComplete: false,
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
        'shownCount',
        'weekShownCount',
        'weekWindowStart',
      ].sort()
    )
  })
})
