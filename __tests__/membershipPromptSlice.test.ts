import reducer, {
  dismissHomeStrip,
  dismissPaywall,
  membershipPromptInitialState,
  recordAppOpen,
  recordPaywallShown,
  resetMembershipPrompts,
  selectCanShowPaywall,
  selectShowHomeStrip,
} from '../redux/membershipPromptSlice'
import type { MembershipPromptState } from '../redux/membershipPromptSlice'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const SIX_HOURS_MS = 6 * 60 * 60 * 1000

function promptState(overrides: Partial<MembershipPromptState> = {}): {
  membershipPrompt: MembershipPromptState
} {
  return {
    membershipPrompt: { ...membershipPromptInitialState, ...overrides },
  }
}

describe('membershipPromptSlice', () => {
  describe('recordPaywallShown weekly cap', () => {
    it('starts a week window and increments weekShownCount within the same week', () => {
      let state = reducer(membershipPromptInitialState, recordPaywallShown())
      expect(state.weekWindowStart).not.toBeNull()
      expect(state.weekShownCount).toBe(1)
      expect(state.shownCount).toBe(1)
      expect(state.lastShownAt).toBe(state.weekWindowStart)

      state = reducer(state, recordPaywallShown())
      expect(state.weekShownCount).toBe(2)
      expect(state.shownCount).toBe(2)
      expect(state.weekWindowStart).toBeLessThanOrEqual(state.lastShownAt!)
    })

    it('resets the week window when the previous window is older than seven days', () => {
      const staleStart = Date.now() - WEEK_MS - 1000
      const seeded: MembershipPromptState = {
        ...membershipPromptInitialState,
        weekWindowStart: staleStart,
        weekShownCount: 3,
        shownCount: 3,
        lastShownAt: staleStart,
      }
      const state = reducer(seeded, recordPaywallShown())
      expect(state.weekShownCount).toBe(1)
      expect(state.weekWindowStart).toBeGreaterThan(staleStart)
      expect(state.shownCount).toBe(4)
    })
  })

  describe('selectCanShowPaywall', () => {
    it('returns false while dismissedUntil is in the future', () => {
      expect(selectCanShowPaywall(promptState({ dismissedUntil: Date.now() + SIX_HOURS_MS }))).toBe(
        false
      )
    })

    it('returns false during the 6h cooldown after lastShownAt', () => {
      expect(selectCanShowPaywall(promptState({ lastShownAt: Date.now() - 60_000 }))).toBe(false)
    })

    it('returns false when weekly shown count is already 3', () => {
      expect(
        selectCanShowPaywall(
          promptState({
            weekWindowStart: Date.now() - 60_000,
            weekShownCount: 3,
            lastShownAt: Date.now() - SIX_HOURS_MS - 1000,
          })
        )
      ).toBe(false)
    })

    it('returns true when not dismissed, past cooldown, and under weekly cap', () => {
      expect(
        selectCanShowPaywall(
          promptState({
            dismissedUntil: Date.now() - 1000,
            lastShownAt: Date.now() - SIX_HOURS_MS - 1000,
            weekWindowStart: Date.now() - 60_000,
            weekShownCount: 2,
          })
        )
      ).toBe(true)
    })
  })

  describe('selectShowHomeStrip', () => {
    it('requires appOpenCount >= 2, not pro, and not dismissed', () => {
      expect(
        selectShowHomeStrip({
          billing: { isPro: false },
          membershipPrompt: { ...membershipPromptInitialState, appOpenCount: 1 },
        })
      ).toBe(false)

      expect(
        selectShowHomeStrip({
          billing: { isPro: true },
          membershipPrompt: { ...membershipPromptInitialState, appOpenCount: 2 },
        })
      ).toBe(false)

      const dismissed = reducer(membershipPromptInitialState, dismissHomeStrip())
      expect(
        selectShowHomeStrip({
          billing: { isPro: false },
          membershipPrompt: { ...dismissed, appOpenCount: 2 },
        })
      ).toBe(false)

      expect(
        selectShowHomeStrip({
          billing: { isPro: false },
          membershipPrompt: { ...membershipPromptInitialState, appOpenCount: 2 },
        })
      ).toBe(true)
    })
  })

  it('resetMembershipPrompts restores the initial prompt state', () => {
    let state = reducer(membershipPromptInitialState, recordAppOpen())
    state = reducer(state, recordPaywallShown())
    state = reducer(state, dismissPaywall({ hours: 12 }))
    state = reducer(state, resetMembershipPrompts())
    expect(state).toEqual(membershipPromptInitialState)
  })
})
