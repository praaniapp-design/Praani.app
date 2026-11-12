/**
 * @jest-environment jsdom
 */
import {
  MEMBERSHIP_RETURN_KEY,
  MEMBERSHIP_RETURN_TTL_MS,
  clearMembershipReturn,
  consumeContinueGoogleParams,
  peekMembershipReturn,
  rememberMembershipReturn,
  takeContinueGoogleRequest,
} from '../utils/membershipReturn'

beforeEach(() => {
  window.sessionStorage.clear()
  window.localStorage.clear()
  window.history.replaceState({}, '', '/')
})

describe('membership return intent', () => {
  it('survives losing sessionStorage across the Google hop (localStorage copy)', () => {
    rememberMembershipReturn('corporate', 1000)
    window.sessionStorage.clear()
    expect(peekMembershipReturn(2000)).toEqual({ path: '/membership', plan: 'corporate', at: 1000 })
  })

  it('expires so an old intent never hijacks a later visit', () => {
    rememberMembershipReturn('other', 0)
    expect(peekMembershipReturn(MEMBERSHIP_RETURN_TTL_MS + 1)).toBeNull()
  })

  it('ignores junk and clears both stores', () => {
    window.localStorage.setItem(MEMBERSHIP_RETURN_KEY, '{bad')
    expect(peekMembershipReturn()).toBeNull()
    rememberMembershipReturn(null)
    expect(peekMembershipReturn()?.plan).toBeNull()
    clearMembershipReturn()
    expect(window.localStorage.getItem(MEMBERSHIP_RETURN_KEY)).toBeNull()
    expect(window.sessionStorage.getItem(MEMBERSHIP_RETURN_KEY)).toBeNull()
  })

  it('reads the www → apex hand-off once and cleans the URL', () => {
    window.history.replaceState({}, '', '/membership?google=continue&plan=corporate')
    expect(consumeContinueGoogleParams()).toBe(true)
    expect(window.location.pathname + window.location.search).toBe('/membership')
    expect(peekMembershipReturn()?.plan).toBe('corporate')
    expect(takeContinueGoogleRequest()).toBe(true)
    expect(takeContinueGoogleRequest()).toBe(false)
  })

  it('leaves ordinary URLs alone', () => {
    window.history.replaceState({}, '', '/membership?checkout=success')
    expect(consumeContinueGoogleParams()).toBe(false)
    expect(window.location.search).toBe('?checkout=success')
  })
})
