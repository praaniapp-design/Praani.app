/**
 * phoneOtpSession — memory + sessionStorage (~2h TTL)
 */
/* eslint-env browser */

import {
  clearPhoneOtpSession,
  getPhoneOtpSession,
  isMsg91OtpAuthError,
  phoneOtpSessionMatches,
  setPhoneOtpSession,
} from '../services/auth/phoneOtpSession'

describe('phoneOtpSession', () => {
  beforeEach(() => {
    clearPhoneOtpSession()
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.clear()
    }
  })

  it('stores and matches a verified phone', () => {
    setPhoneOtpSession('9876543210', 'tok_abc')
    expect(getPhoneOtpSession()).toEqual({ phone: '9876543210', accessToken: 'tok_abc' })
    expect(phoneOtpSessionMatches('9876543210')).toBe(true)
    expect(phoneOtpSessionMatches('9999999999')).toBe(false)
  })

  it('normalizes to last 10 digits', () => {
    setPhoneOtpSession('+91 98765 43210', ' tok ')
    expect(getPhoneOtpSession()?.phone).toBe('9876543210')
  })

  it('clears memory and storage', () => {
    setPhoneOtpSession('9876543210', 'tok_abc')
    clearPhoneOtpSession()
    expect(getPhoneOtpSession()).toBeNull()
  })

  it('classifies MSG91 OTP errors narrowly', () => {
    expect(isMsg91OtpAuthError('Verify your mobile with OTP')).toBe(true)
    expect(isMsg91OtpAuthError('Payment verification failed')).toBe(false)
    expect(isMsg91OtpAuthError('AuthenticationFailure from provider')).toBe(false)
  })
})
