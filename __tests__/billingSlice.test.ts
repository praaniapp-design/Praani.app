import reducer, {
  billingInitialState,
  markDeviceWelcomeComplete,
  markPhoneOtpSkipped,
  markPhoneOtpVerified,
  resetBilling,
  setDisplayName,
  setEntitlements,
  setMemberSessionActive,
  setSessionNeedsRecovery,
  setSyncError,
  setUsername,
  setVerifiedIdentity,
} from '../redux/billingSlice'
import type { EntitlementSnapshot } from '../services/billing/entitlementSync'

describe('billingSlice', () => {
  it('setEntitlements updates pro flags, email, and optional profile fields', () => {
    const snap: EntitlementSnapshot = {
      isPro: true,
      planExpiresAt: Date.now() + 86_400_000,
      linkedEmail: 'member@example.com',
      username: '9812345670',
      fullName: 'Ada Member',
    }
    const before = Date.now()
    const state = reducer(billingInitialState, setEntitlements(snap))
    expect(state.isPro).toBe(true)
    expect(state.planExpiresAt).toBe(snap.planExpiresAt)
    expect(state.linkedEmail).toBe('member@example.com')
    expect(state.username).toBe('9812345670')
    expect(state.displayName).toBe('Ada Member')
    expect(state.lastSyncError).toBeNull()
    expect(state.lastSyncedAt).toBeGreaterThanOrEqual(before)
  })

  it('setEntitlements leaves username/displayName when snapshot omits them', () => {
    const seeded = reducer(billingInitialState, setUsername('9812345670'))
    const withName = reducer(seeded, setDisplayName('Keep Me'))
    const state = reducer(
      withName,
      setEntitlements({
        isPro: false,
        planExpiresAt: null,
        linkedEmail: null,
        username: null,
        fullName: null,
      })
    )
    expect(state.username).toBe('9812345670')
    expect(state.displayName).toBe('Keep Me')
    expect(state.isPro).toBe(false)
  })

  it('setUsername and setDisplayName update profile fields', () => {
    let state = reducer(billingInitialState, setUsername('9876543210'))
    state = reducer(state, setDisplayName('Guest User'))
    expect(state.username).toBe('9876543210')
    expect(state.displayName).toBe('Guest User')

    state = reducer(state, setUsername(null))
    state = reducer(state, setDisplayName(null))
    expect(state.username).toBeNull()
    expect(state.displayName).toBeNull()
  })

  it('setSyncError stores and clears the last sync error', () => {
    let state = reducer(billingInitialState, setSyncError('network failed'))
    expect(state.lastSyncError).toBe('network failed')
    state = reducer(state, setSyncError(null))
    expect(state.lastSyncError).toBeNull()
  })

  it('resetBilling clears session fields and welcome completion', () => {
    let state = reducer(
      billingInitialState,
      setEntitlements({
        isPro: true,
        planExpiresAt: Date.now() + 1000,
        linkedEmail: 'a@b.com',
        username: '9812345670',
        fullName: 'Pro User',
      })
    )
    state = reducer(state, markDeviceWelcomeComplete())
    state = reducer(state, setSyncError('stale'))
    state = reducer(state, resetBilling())
    expect(state.isPro).toBe(false)
    expect(state.username).toBeNull()
    expect(state.lastSyncError).toBeNull()
    expect(state.deviceWelcomeComplete).toBe(false)
    expect(state.bootstrapComplete).toBe(true)
    expect(state.phoneOtpVerifiedPhone).toBeNull()
    expect(state.phoneOtpSkipped).toBe(false)
  })

  it('setVerifiedIdentity atomically sets phone, username, and optional name', () => {
    let state = reducer(billingInitialState, markPhoneOtpSkipped())
    state = reducer(state, setVerifiedIdentity({ phone: '9876543210', name: 'Ada' }))
    expect(state.phoneOtpVerifiedPhone).toBe('9876543210')
    expect(state.username).toBe('9876543210')
    expect(state.displayName).toBe('Ada')
    expect(state.phoneOtpSkipped).toBe(false)
  })

  it('markPhoneOtpVerified and markPhoneOtpSkipped track OTP gate', () => {
    let state = reducer(billingInitialState, markPhoneOtpSkipped())
    expect(state.phoneOtpSkipped).toBe(true)
    expect(state.phoneOtpVerifiedPhone).toBeNull()
    state = reducer(state, markPhoneOtpVerified('9876543210'))
    expect(state.phoneOtpVerifiedPhone).toBe('9876543210')
    expect(state.phoneOtpSkipped).toBe(false)
    expect(state.username).toBe('9876543210')
    state = reducer(state, markPhoneOtpSkipped())
    expect(state.phoneOtpSkipped).toBe(true)
    expect(state.phoneOtpVerifiedPhone).toBeNull()
  })

  it('setMemberSessionActive marks phone verified and clears recovery', () => {
    let state = reducer(billingInitialState, setSessionNeedsRecovery(true))
    state = reducer(state, markPhoneOtpSkipped())
    state = reducer(state, setMemberSessionActive({ phone: '9876543210', name: 'Priya' }))
    expect(state.isPhoneVerified).toBe(true)
    expect(state.verifiedPhone).toBe('9876543210')
    expect(state.phoneOtpVerifiedPhone).toBe('9876543210')
    expect(state.username).toBe('9876543210')
    expect(state.displayName).toBe('Priya')
    expect(state.phoneOtpSkipped).toBe(false)
    expect(state.sessionNeedsRecovery).toBe(false)
  })

  it('setSessionNeedsRecovery toggles recovery flag', () => {
    let state = reducer(billingInitialState, setSessionNeedsRecovery(true))
    expect(state.sessionNeedsRecovery).toBe(true)
    state = reducer(state, setSessionNeedsRecovery(false))
    expect(state.sessionNeedsRecovery).toBe(false)
  })

  it('resetBilling clears member session identity flags', () => {
    let state = reducer(
      billingInitialState,
      setMemberSessionActive({ phone: '9876543210', name: 'Priya' })
    )
    state = reducer(state, setSessionNeedsRecovery(true))
    state = reducer(state, resetBilling())
    expect(state.isPhoneVerified).toBe(false)
    expect(state.verifiedPhone).toBeNull()
    expect(state.sessionNeedsRecovery).toBe(false)
  })
})
