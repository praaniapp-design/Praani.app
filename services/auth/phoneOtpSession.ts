/**
 * MSG91 access-token from a successful widget verifyOtp.
 * Kept in memory and mirrored to web sessionStorage so onboarding → membership
 * does not force a second OTP when the token is still valid.
 */
/* eslint-env browser */

const STORAGE_KEY = 'praani_phone_otp_session'
/** Client cache window; server still rejects expired MSG91 JWTs. */
const TTL_MS = 2 * 60 * 60 * 1000

type StoredSession = {
  phone: string
  accessToken: string
  expiresAt: number
}

let sessionPhone: string | null = null
let sessionAccessToken: string | null = null
let sessionExpiresAt = 0

function canUseSessionStorage(): boolean {
  return typeof sessionStorage !== 'undefined'
}

function readStored(): StoredSession | null {
  if (!canUseSessionStorage()) {
    return null
  }
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }
    const parsed = JSON.parse(raw) as StoredSession
    if (
      !parsed ||
      typeof parsed.phone !== 'string' ||
      typeof parsed.accessToken !== 'string' ||
      typeof parsed.expiresAt !== 'number'
    ) {
      return null
    }
    if (Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(STORAGE_KEY)
      return null
    }
    return parsed
  } catch {
    return null
  }
}

function writeStored(phone: string, accessToken: string, expiresAt: number): void {
  if (!canUseSessionStorage()) {
    return
  }
  try {
    const payload: StoredSession = { phone, accessToken, expiresAt }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    /* private mode / quota */
  }
}

function clearStored(): void {
  if (!canUseSessionStorage()) {
    return
  }
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

function hydrateFromStorage(): void {
  if (sessionPhone && sessionAccessToken && Date.now() <= sessionExpiresAt) {
    return
  }
  const stored = readStored()
  if (!stored) {
    sessionPhone = null
    sessionAccessToken = null
    sessionExpiresAt = 0
    return
  }
  sessionPhone = stored.phone
  sessionAccessToken = stored.accessToken
  sessionExpiresAt = stored.expiresAt
}

export function setPhoneOtpSession(phone10: string, accessToken: string): void {
  const phone = String(phone10 ?? '')
    .replace(/\D/g, '')
    .slice(-10)
  const token = String(accessToken ?? '').trim()
  if (!phone || !token) {
    return
  }
  sessionPhone = phone
  sessionAccessToken = token
  sessionExpiresAt = Date.now() + TTL_MS
  writeStored(phone, token, sessionExpiresAt)
}

export function getPhoneOtpSession(): { phone: string; accessToken: string } | null {
  hydrateFromStorage()
  if (!sessionPhone || !sessionAccessToken) {
    return null
  }
  if (Date.now() > sessionExpiresAt) {
    clearPhoneOtpSession()
    return null
  }
  return { phone: sessionPhone, accessToken: sessionAccessToken }
}

export function clearPhoneOtpSession(): void {
  sessionPhone = null
  sessionAccessToken = null
  sessionExpiresAt = 0
  clearStored()
}

export function phoneOtpSessionMatches(phone10: string): boolean {
  const session = getPhoneOtpSession()
  if (!session) {
    return false
  }
  const digits = String(phone10 ?? '')
    .replace(/\D/g, '')
    .slice(-10)
  return session.phone === digits
}

/** True when the message clearly means the MSG91 OTP/JWT failed — not payment. */
export function isMsg91OtpAuthError(message: string): boolean {
  const lower = String(message ?? '').toLowerCase()
  if (!lower) {
    return false
  }
  return (
    lower.includes('otp') ||
    lower.includes('msg91') ||
    lower.includes('access token') ||
    lower.includes('verify your mobile') ||
    lower.includes('verified number does not match') ||
    lower.includes('missing otp')
  )
}
