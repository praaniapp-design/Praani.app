/**
 * @jest-environment jsdom
 */
const mockAuth = {
  getSession: jest.fn(),
  setSession: jest.fn(),
  exchangeCodeForSession: jest.fn(),
  signInAnonymously: jest.fn(async () => ({ data: {}, error: null })),
}

jest.mock('../services/billing/billingConfig', () => ({ isBillingConfigured: () => true }))
jest.mock('../services/billing/supabase', () => ({ getSupabase: () => ({ auth: mockAuth }) }))
jest.mock('../services/billing/installId', () => ({
  getOrCreateInstallId: async () => 'install-1',
}))
jest.mock('../services/billing/entitlementSync', () => ({
  fetchEntitlements: jest.fn(async () => ({ isPro: false })),
}))
jest.mock('../services/billing/memberAuth', () => ({
  linkGoogleMember: jest.fn(async () => ({
    authEmail: 'a@b.co',
    fullName: 'A',
    needsMobile: false,
  })),
}))
jest.mock('../redux/billingSlice', () => {
  const mk = (type: string) => (payload?: unknown) => ({ type, payload })
  return {
    setBootstrapComplete: mk('bootstrapComplete'),
    setEntitlements: mk('entitlements'),
    setGoogleMember: mk('googleMember'),
    setInstallId: mk('installId'),
    setSyncError: mk('syncError'),
    setSessionNeedsRecovery: mk('needsRecovery'),
  }
})

import {
  __resetOAuthReturnForTests,
  captureOAuthCallback,
  getOAuthReturnState,
} from '../services/auth/oauthReturn'
import { bootstrapBilling, ensureKitAuthSession } from '../services/billing/runBillingSync'

const google = { user: { id: 'u1', is_anonymous: false, app_metadata: { provider: 'google' } } }
const guest = { user: { id: 'g1', is_anonymous: true } }

beforeEach(() => {
  jest.useFakeTimers()
  __resetOAuthReturnForTests()
  Object.values(mockAuth).forEach((fn) => (fn as jest.Mock).mockReset())
  mockAuth.signInAnonymously.mockResolvedValue({ data: {}, error: null })
})
afterEach(() => jest.useRealTimers())

async function run(p: Promise<unknown>): Promise<void> {
  for (let i = 0; i < 60; i += 1) {
    await Promise.resolve()
    jest.advanceTimersByTime(1000)
  }
  await p
}

describe('bootstrapBilling while a Google return is landing', () => {
  it('waits for a late Google session instead of starting a guest session', async () => {
    window.history.replaceState({}, '', '/membership#access_token=a&refresh_token=r')
    captureOAuthCallback()
    let calls = 0
    mockAuth.getSession.mockImplementation(async () => {
      calls += 1
      // Google session only appears after ~1.5s (slow /user call).
      return { data: { session: calls >= 4 ? google : null } }
    })
    mockAuth.setSession.mockResolvedValue({
      data: { session: null },
      error: { message: 'Failed to fetch' },
    })
    const dispatch = jest.fn()
    await run(bootstrapBilling(dispatch))
    expect(mockAuth.signInAnonymously).not.toHaveBeenCalled()
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'googleMember' }))
    expect(dispatch).toHaveBeenCalledWith({ type: 'bootstrapComplete', payload: true })
  })

  it('does not fall back to a guest session when the return fails; shows retry state', async () => {
    window.history.replaceState({}, '', '/membership#access_token=a&refresh_token=r')
    captureOAuthCallback()
    mockAuth.getSession.mockResolvedValue({ data: { session: null } })
    mockAuth.setSession.mockResolvedValue({
      data: { session: null },
      error: { message: 'Failed to fetch' },
    })
    const dispatch = jest.fn()
    await run(bootstrapBilling(dispatch))
    expect(mockAuth.signInAnonymously).not.toHaveBeenCalled()
    expect(getOAuthReturnState().status).toBe('failed')
    expect(dispatch).toHaveBeenCalledWith({ type: 'bootstrapComplete', payload: true })
  })

  it('an old guest session does not hide the Google return', async () => {
    window.history.replaceState({}, '', '/membership#access_token=a&refresh_token=r')
    captureOAuthCallback()
    mockAuth.getSession.mockResolvedValueOnce({ data: { session: guest } })
    mockAuth.getSession.mockResolvedValue({ data: { session: guest } })
    mockAuth.setSession.mockResolvedValue({ data: { session: google }, error: null })
    const dispatch = jest.fn()
    await run(bootstrapBilling(dispatch))
    expect(mockAuth.setSession).toHaveBeenCalled()
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'googleMember' }))
  })

  it('still starts a guest session on a normal visit (no callback)', async () => {
    window.history.replaceState({}, '', '/membership')
    mockAuth.getSession.mockResolvedValue({ data: { session: null } })
    await run(bootstrapBilling(jest.fn()))
    expect(mockAuth.signInAnonymously).toHaveBeenCalledTimes(1)
  })

  it('ensureKitAuthSession uses the landing Google session, not a guest one', async () => {
    window.history.replaceState({}, '', '/membership#access_token=a&refresh_token=r')
    captureOAuthCallback()
    mockAuth.getSession.mockResolvedValueOnce({ data: { session: null } })
    mockAuth.getSession.mockResolvedValue({ data: { session: google } })
    await run(ensureKitAuthSession())
    expect(mockAuth.signInAnonymously).not.toHaveBeenCalled()
  })
})
