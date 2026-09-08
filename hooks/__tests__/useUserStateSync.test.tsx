/**
 * Wave 0 P0 regression: the debounced push subscriber was live before the
 * first pull finished, so a previous member's leftover local slices were
 * uploaded into the newly signed-in member's cloud rows.
 *
 * Asserts observable ordering (push must not fire until pull resolves), so
 * removing the `pushEnabledRef` gate turns this file red.
 */
import React from 'react'
import { Provider } from 'react-redux'
import { act, cleanup, render } from '@testing-library/react-native'
import { store } from '../../redux/store'
import { toggleFavorite } from '../../redux/yogaSlice'
import { clearMemberLocalState } from '../../services/billing/clearMemberLocalState'
import * as userStateSync from '../../services/sync/userStateSync'
import { useUserStateSync } from '../useUserStateSync'

const PUSH_DEBOUNCE_MS = 2500

type AuthEvent = 'SIGNED_IN' | 'SIGNED_OUT' | 'INITIAL_SESSION' | 'USER_UPDATED'

let mockAuthCallback: ((event: AuthEvent) => void) | null = null
const mockUnsubscribe = jest.fn()

jest.mock('../../services/billing/billingConfig', () => ({
  isBillingConfigured: () => true,
}))

// Plain store, no redux-persist: the hook reads this singleton directly, and
// persistStore would leave AsyncStorage timers open after the run.
jest.mock('../../redux/store', () => {
  const { configureStore } = require('@reduxjs/toolkit')
  const rootReducer = require('../../redux/rootReducer').default
  return { store: configureStore({ reducer: rootReducer }) }
})

jest.mock('../../services/billing/supabase', () => ({
  getSupabase: () => ({
    auth: {
      onAuthStateChange: (cb: (event: AuthEvent) => void) => {
        mockAuthCallback = cb
        return { data: { subscription: { unsubscribe: mockUnsubscribe } } }
      },
    },
  }),
}))

jest.mock('../../services/sync/practiceDailyRollup', () => ({
  syncPracticeDailyRollup: jest.fn(),
}))

jest.mock('../../services/sync/userStateSync', () => {
  const actual = jest.requireActual('../../services/sync/userStateSync')
  return {
    SYNC_SLICES: actual.SYNC_SLICES,
    pullUserState: jest.fn(() => Promise.resolve()),
    pushUserState: jest.fn(() => Promise.resolve()),
  }
})

const pullUserState = userStateSync.pullUserState as jest.Mock
const pushUserState = userStateSync.pushUserState as jest.Mock

function deferredPull(): { resolve: () => void } {
  let release: () => void = () => undefined
  pullUserState.mockReturnValueOnce(
    new Promise<void>((res) => {
      release = () => res()
    })
  )
  return { resolve: () => release() }
}

function SyncProbe(): null {
  useUserStateSync()
  return null
}

/** Mounts the hook under the real store the sync engine reads from. */
function mountSync() {
  return render(
    <Provider store={store}>
      <SyncProbe />
    </Provider>
  )
}

/** A real change to a synced slice, which should mark `yoga` dirty. */
function practiceOnThisDevice() {
  act(() => {
    store.dispatch(toggleFavorite('evening-unwind'))
  })
}

function runDebounce() {
  act(() => {
    jest.advanceTimersByTime(PUSH_DEBOUNCE_MS + 100)
  })
}

describe('useUserStateSync push gating', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    mockAuthCallback = null
    pullUserState.mockReset()
    pullUserState.mockReturnValue(Promise.resolve())
    pushUserState.mockReset()
    pushUserState.mockReturnValue(Promise.resolve())
    mockUnsubscribe.mockClear()
    clearMemberLocalState(store.dispatch)
  })

  afterEach(() => {
    act(() => {
      cleanup()
    })
    jest.useRealTimers()
  })

  it('does not push local state until the first pull has completed', async () => {
    const pull = deferredPull()
    mountSync()

    practiceOnThisDevice()
    runDebounce()

    // This is the leak: pushing here would write leftover state to whoever
    // is signed in now.
    expect(pushUserState).not.toHaveBeenCalled()

    await act(async () => {
      pull.resolve()
    })

    practiceOnThisDevice()
    runDebounce()

    expect(pushUserState).toHaveBeenCalledTimes(1)
    const slices = pushUserState.mock.calls[0][2] as string[]
    expect(slices).toContain('yoga')
  })

  it('clears the previous member and stops pushing on SIGNED_OUT', async () => {
    mountSync()
    await act(async () => {
      await Promise.resolve()
    })

    practiceOnThisDevice()
    expect(store.getState().yoga.favoriteCourseIds).toEqual(['evening-unwind'])
    pushUserState.mockClear()

    act(() => {
      mockAuthCallback?.('SIGNED_OUT')
    })

    expect(store.getState().yoga.favoriteCourseIds).toEqual([])
    expect(store.getState().sync.lastPushedAt).toEqual({})

    practiceOnThisDevice()
    runDebounce()
    expect(pushUserState).not.toHaveBeenCalled()
  })

  it('re-pulls before re-enabling push when a new member signs in', async () => {
    mountSync()
    await act(async () => {
      await Promise.resolve()
    })

    act(() => {
      mockAuthCallback?.('SIGNED_OUT')
    })
    pushUserState.mockClear()

    const pull = deferredPull()
    act(() => {
      mockAuthCallback?.('SIGNED_IN')
    })

    practiceOnThisDevice()
    runDebounce()
    expect(pushUserState).not.toHaveBeenCalled()

    await act(async () => {
      pull.resolve()
    })

    practiceOnThisDevice()
    runDebounce()
    expect(pushUserState).toHaveBeenCalledTimes(1)
  })

  it('only pushes slices that are declared cloud-backed', async () => {
    mountSync()
    await act(async () => {
      await Promise.resolve()
    })

    practiceOnThisDevice()
    runDebounce()

    const slices = pushUserState.mock.calls[0][2] as string[]
    for (const slice of slices) {
      expect(userStateSync.SYNC_SLICES).toContain(slice)
    }
  })
})
