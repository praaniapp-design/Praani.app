import { createHash } from 'crypto'
import {
  authEmailOf,
  isEmailOrGoogleAuthUser,
  isEmailOtpAuthUser,
} from '../services/auth/googleIdentity'
import { generateNoncePair, getGoogleClientId } from '../services/auth/googleGis'
import { signInWithGoogleIdToken } from '../services/auth/googleSignIn'
import {
  isValidEmail,
  isValidEmailOtpCode,
  normalizeEmail,
  normalizeEmailOtpCode,
  sendEmailOtp,
  verifyEmailOtp,
} from '../services/auth/emailOtp'

const mockSignInWithIdToken = jest.fn()
const mockSignInWithOtp = jest.fn()
const mockVerifyOtp = jest.fn()

jest.mock('../services/billing/supabase', () => ({
  getSupabase: () => ({
    auth: {
      signInWithIdToken: mockSignInWithIdToken,
      signInWithOtp: mockSignInWithOtp,
      verifyOtp: mockVerifyOtp,
    },
  }),
}))

describe('Google Identity Services (GIS) helpers', () => {
  const origEnv = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID

  afterEach(() => {
    jest.clearAllMocks()
    if (origEnv === undefined) {
      delete process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID
    } else {
      process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID = origEnv
    }
  })

  it('reads EXPO_PUBLIC_GOOGLE_CLIENT_ID when configured and returns null when empty', () => {
    delete process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID
    expect(getGoogleClientId()).toBeNull()

    process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID = '   '
    expect(getGoogleClientId()).toBeNull()

    process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID = ' 123-abc.apps.googleusercontent.com '
    expect(getGoogleClientId()).toBe('123-abc.apps.googleusercontent.com')
  })

  it('generates a random rawNonce and its exact SHA-256 hex digest', async () => {
    const first = await generateNoncePair()
    const second = await generateNoncePair()

    expect(first.rawNonce).toMatch(/^[0-9a-f]{64}$/)
    expect(first.hashedNonce).toMatch(/^[0-9a-f]{64}$/)
    expect(first.rawNonce).not.toBe(second.rawNonce)

    const expectedHash = createHash('sha256').update(first.rawNonce, 'utf8').digest('hex')
    expect(first.hashedNonce).toBe(expectedHash)
  })

  it('exchanges a Google ID token and rawNonce via supabase.auth.signInWithIdToken', async () => {
    mockSignInWithIdToken.mockResolvedValueOnce({ data: {}, error: null })
    await signInWithGoogleIdToken('id-token-jwt', 'raw-nonce-123')
    expect(mockSignInWithIdToken).toHaveBeenCalledWith({
      provider: 'google',
      token: 'id-token-jwt',
      nonce: 'raw-nonce-123',
    })
  })

  it('surfaces errors from signInWithGoogleIdToken', async () => {
    mockSignInWithIdToken.mockResolvedValueOnce({
      data: {},
      error: { message: 'Invalid ID token' },
    })
    await expect(signInWithGoogleIdToken('bad-token', 'nonce')).rejects.toThrow('Invalid ID token')
  })
})

describe('Email 6-digit OTP helpers', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('validates real email addresses and rejects synthetic @members.local emails', () => {
    expect(normalizeEmail('  User@Company.COM ')).toBe('user@company.com')
    expect(isValidEmail('user@company.com')).toBe(true)
    expect(isValidEmail('not-an-email')).toBe(false)
    expect(isValidEmail('9845012345@members.local')).toBe(false)
  })

  it('normalizes and validates 6-digit OTP codes', () => {
    expect(normalizeEmailOtpCode('12 34-5678')).toBe('123456')
    expect(isValidEmailOtpCode('123456')).toBe(true)
    expect(isValidEmailOtpCode('12345')).toBe(false)
  })

  it('recognises email OTP sessions and excludes anonymous or synthetic phone accounts', () => {
    expect(isEmailOtpAuthUser({ app_metadata: { provider: 'email' }, email: 'a@b.co' })).toBe(true)
    expect(isEmailOrGoogleAuthUser({ app_metadata: { provider: 'email' }, email: 'a@b.co' })).toBe(
      true
    )
    expect(
      isEmailOtpAuthUser({ app_metadata: { provider: 'email' }, email: '9845012345@members.local' })
    ).toBe(false)
    expect(
      isEmailOtpAuthUser({
        is_anonymous: true,
        app_metadata: { provider: 'email' },
        email: 'a@b.co',
      })
    ).toBe(false)
    expect(authEmailOf({ email: 'a@b.co' })).toBe('a@b.co')
  })

  it('sends and verifies 6-digit email OTP via Supabase Auth', async () => {
    mockSignInWithOtp.mockResolvedValueOnce({ data: {}, error: null })
    await sendEmailOtp(' Member@Company.IN ')
    expect(mockSignInWithOtp).toHaveBeenCalledWith({
      email: 'member@company.in',
      options: { shouldCreateUser: true },
    })

    mockVerifyOtp.mockResolvedValueOnce({ data: {}, error: null })
    await verifyEmailOtp('Member@Company.IN', '482 910')
    expect(mockVerifyOtp).toHaveBeenCalledWith({
      email: 'member@company.in',
      token: '482910',
      type: 'email',
    })
  })

  it('rejects invalid email or short code before calling Supabase', async () => {
    await expect(sendEmailOtp('bad')).rejects.toThrow()
    await expect(verifyEmailOtp('user@company.com', '123')).rejects.toThrow()
    expect(mockSignInWithOtp).not.toHaveBeenCalled()
    expect(mockVerifyOtp).not.toHaveBeenCalled()
  })
})
