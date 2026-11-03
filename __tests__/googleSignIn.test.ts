import {
  authEmailOf,
  googleOAuthRedirect,
  isGoogleAuthUser,
  isGoogleMemberUsername,
} from '../services/auth/googleIdentity'
import { googleRedirectTo } from '../services/auth/googleSignIn'

describe('google sign-in', () => {
  it('builds redirectTo as origin plus the return path', () => {
    expect(googleOAuthRedirect('https://praani.app', '/membership')).toBe(
      'https://praani.app/membership'
    )
    expect(googleRedirectTo('https://preview-google-signin.rent-32c.pages.dev', '/signin')).toBe(
      'https://preview-google-signin.rent-32c.pages.dev/signin'
    )
    expect(googleOAuthRedirect('https://praani.app/', 'membership/headphones')).toBe(
      'https://praani.app/membership/headphones'
    )
  })

  it('recognises a Google session and ignores synthetic phone emails', () => {
    expect(isGoogleAuthUser({ app_metadata: { provider: 'google' }, email: 'a@b.co' })).toBe(true)
    expect(isGoogleAuthUser({ is_anonymous: true, app_metadata: { provider: 'anonymous' } })).toBe(
      false
    )
    expect(authEmailOf({ email: 'A@B.co' })).toBe('a@b.co')
    expect(authEmailOf({ email: '9000000000@members.local' })).toBeNull()
    expect(isGoogleMemberUsername(`g${'a'.repeat(23)}`)).toBe(true)
    expect(isGoogleMemberUsername('9845012345')).toBe(false)
  })
})
