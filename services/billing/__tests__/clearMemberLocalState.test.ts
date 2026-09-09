/**
 * Wave 0/1 P0 regression: signing out left the previous member's practice data
 * on the device, where it was then pushed into the next member's cloud rows.
 *
 * These assert observable store state, not source text — revert
 * `clearMemberLocalState` (or drop a slice from it) and this file goes red.
 */
import { configureStore } from '@reduxjs/toolkit'
import rootReducer from '../../../redux/rootReducer'
import type { AppDispatch } from '../../../redux/store'
import { clearMemberLocalState } from '../clearMemberLocalState'

type RootState = ReturnType<typeof rootReducer>

const PRISTINE = rootReducer(undefined, { type: '@@TEST_INIT' })

/** Slices that have a cloud copy, so clearing them on logout is safe. */
const MUST_CLEAR = [
  'yoga',
  'mood',
  'dailyRoutine',
  'homePrefs',
  'meditation',
  'habits',
  'journey',
  'sync',
] as const

/**
 * Slices that must survive logout practice clearing.
 * `billing.deviceWelcomeComplete` is set true on logout so welcome does not replay;
 * other billing session fields are reset separately by `logoutToWelcome`.
 */
const MUST_SURVIVE_UNCHANGED = ['membershipPrompt'] as const

/** State as it looks after member A has practised on this device. */
function memberAState(): RootState {
  return {
    ...PRISTINE,
    yoga: {
      ...PRISTINE.yoga,
      currentStreak: 7,
      totalMinutesPracticed: 214,
      lastPracticeDay: '2026-09-07',
      favoriteCourseIds: ['evening-unwind'],
      recentCourseIds: ['evening-unwind'],
    },
    mood: { ...PRISTINE.mood, onboardingComplete: true },
    billing: { ...PRISTINE.billing, deviceWelcomeComplete: true },
    dailyRoutine: {
      ...PRISTINE.dailyRoutine,
      customTitle: 'Member A routine',
      dailyFlowPathName: 'Member A flow',
    },
    homePrefs: {
      ...PRISTINE.homePrefs,
      firstOpenAt: '2026-09-01T04:30:00.000Z',
      socialProofDismissed: true,
    },
    meditation: {
      ...PRISTINE.meditation,
      activity: { '2026-09-07': { duration: 600000 } },
      filepaths: ['/member-a/track.mp3'],
    },
    sync: {
      ...PRISTINE.sync,
      lastPushedAt: { yoga: '2026-09-07T18:00:00.000Z' },
      lastPulledAt: { yoga: '2026-09-07T17:00:00.000Z' },
      lastSyncedUserId: 'member-a-uuid',
    },
    habits: {
      ...PRISTINE.habits,
      completions: { 'habit-1': ['2026-09-07'] },
    },
    journey: {
      ...PRISTINE.journey,
      activeJourneyId: 'member-a-journey',
    },
  }
}

function makeStore() {
  return configureStore({ reducer: rootReducer, preloadedState: memberAState() })
}

describe('clearMemberLocalState', () => {
  it('clears every cloud-backed slice back to its pristine state', () => {
    const store = makeStore()

    clearMemberLocalState(store.dispatch as AppDispatch)

    const state = store.getState()
    for (const slice of MUST_CLEAR) {
      if (slice === 'mood') {
        expect(state.mood).toEqual({ ...PRISTINE.mood, onboardingComplete: true })
        continue
      }
      expect(state[slice]).toEqual(PRISTINE[slice])
    }
  })

  it('preserves onboardingComplete so Sign out does not replay welcome', () => {
    const store = makeStore()

    clearMemberLocalState(store.dispatch as AppDispatch)

    expect(store.getState().mood.onboardingComplete).toBe(true)
    expect(store.getState().billing.deviceWelcomeComplete).toBe(true)
  })

  it('marks device welcome complete even when mood was incomplete', () => {
    const store = configureStore({
      reducer: rootReducer,
      preloadedState: {
        ...memberAState(),
        mood: { ...PRISTINE.mood, onboardingComplete: false },
        billing: { ...PRISTINE.billing, deviceWelcomeComplete: false },
      },
    })

    clearMemberLocalState(store.dispatch as AppDispatch)

    expect(store.getState().mood.onboardingComplete).toBe(true)
    expect(store.getState().billing.deviceWelcomeComplete).toBe(true)
  })

  it('leaves no trace of the previous member in the cleared slices', () => {
    const store = makeStore()

    clearMemberLocalState(store.dispatch as AppDispatch)

    const cleared = JSON.stringify(MUST_CLEAR.map((s) => store.getState()[s]))
    expect(cleared).not.toContain('member-a-uuid')
    expect(cleared).not.toContain('Member A')
    expect(cleared).not.toContain('/member-a/track.mp3')
    expect(cleared).not.toContain('2026-09-07')
    expect(cleared).not.toContain('member-a-journey')
  })

  it('resets sync bookkeeping so the next member re-pulls instead of clobbering', () => {
    const store = makeStore()

    clearMemberLocalState(store.dispatch as AppDispatch)

    const { sync } = store.getState()
    expect(sync.lastPushedAt).toEqual({})
    expect(sync.lastPulledAt).toEqual({})
    expect(sync.lastSyncedUserId).toBeNull()
  })

  it('keeps membership prompt install prefs that are not member practice data', () => {
    const seeded = memberAState()
    const store = makeStore()

    clearMemberLocalState(store.dispatch as AppDispatch)

    const state = store.getState()
    for (const slice of MUST_SURVIVE_UNCHANGED) {
      expect(state[slice]).toEqual(seeded[slice])
    }
  })

  it('covers exactly the practice slices it claims to — no silent drift', () => {
    const store = makeStore()
    const before = store.getState()

    clearMemberLocalState(store.dispatch as AppDispatch)

    const after = store.getState()
    const changed = (Object.keys(before) as (keyof RootState)[])
      .filter((slice) => before[slice] !== after[slice])
      .sort()

    // billing may also change when deviceWelcomeComplete flips false→true
    expect(changed.filter((s) => s !== 'billing').sort()).toEqual([...MUST_CLEAR].sort())
  })
})
