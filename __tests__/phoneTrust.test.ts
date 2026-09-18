import { isTrustedPhoneMatch, resolvePhoneTrust } from '../services/billing/phoneTrust'

describe('resolvePhoneTrust', () => {
  it('is trusted when isPhoneVerified + verifiedPhone', () => {
    const t = resolvePhoneTrust({
      isPhoneVerified: true,
      verifiedPhone: '9812345678',
      phoneOtpVerifiedPhone: null,
      username: '9812345678',
    })
    expect(t.isTrustedOnThisInstall).toBe(true)
    expect(t.verifiedPhone).toBe('9812345678')
  })

  it('is trusted from legacy phoneOtpVerifiedPhone alone', () => {
    const t = resolvePhoneTrust({
      isPhoneVerified: false,
      verifiedPhone: null,
      phoneOtpVerifiedPhone: '9812345678',
      username: null,
    })
    expect(t.isTrustedOnThisInstall).toBe(true)
    expect(t.verifiedPhone).toBe('9812345678')
  })

  it('is trusted from username when isPhoneVerified', () => {
    const t = resolvePhoneTrust({
      isPhoneVerified: true,
      verifiedPhone: null,
      phoneOtpVerifiedPhone: null,
      username: '9812345678',
    })
    expect(t.isTrustedOnThisInstall).toBe(true)
    expect(t.verifiedPhone).toBe('9812345678')
  })

  it('is not trusted when phoneOtpSkipped', () => {
    const t = resolvePhoneTrust({
      isPhoneVerified: false,
      phoneOtpSkipped: true,
      phoneOtpVerifiedPhone: '9812345678',
      username: '9812345678',
    })
    expect(t.isTrustedOnThisInstall).toBe(false)
    expect(t.verifiedPhone).toBeNull()
  })

  it('is not trusted for guest with no phone', () => {
    const t = resolvePhoneTrust({
      isPhoneVerified: false,
      phoneOtpVerifiedPhone: null,
      username: null,
    })
    expect(t.isTrustedOnThisInstall).toBe(false)
  })

  it('rejects invalid mobiles', () => {
    const t = resolvePhoneTrust({
      isPhoneVerified: true,
      verifiedPhone: '1111111111',
      username: '1111111111',
    })
    expect(t.isTrustedOnThisInstall).toBe(false)
  })
})

describe('isTrustedPhoneMatch', () => {
  it('matches same 10-digit phone', () => {
    const trust = resolvePhoneTrust({
      isPhoneVerified: true,
      verifiedPhone: '9812345678',
    })
    expect(isTrustedPhoneMatch(trust, '9812345678')).toBe(true)
    expect(isTrustedPhoneMatch(trust, '+91 98123 45678')).toBe(true)
    expect(isTrustedPhoneMatch(trust, '9999999999')).toBe(false)
  })

  it('is false when not trusted', () => {
    const trust = resolvePhoneTrust({})
    expect(isTrustedPhoneMatch(trust, '9812345678')).toBe(false)
  })
})
