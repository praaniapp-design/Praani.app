import { ProductCopy } from '../../constants/ProductCopy'
import { getSupabase } from '../billing/supabase'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function normalizeEmail(raw: string): string {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
}

export function isValidEmail(raw: string): boolean {
  const email = normalizeEmail(raw)
  if (!email || email.length > 160 || email.endsWith('@members.local')) return false
  return EMAIL_RE.test(email)
}

export function normalizeEmailOtpCode(raw: string): string {
  return String(raw ?? '')
    .replace(/\D/g, '')
    .slice(0, 6)
}

export function isValidEmailOtpCode(raw: string): boolean {
  return /^\d{6}$/.test(normalizeEmailOtpCode(raw))
}

/** Request a 6-digit passwordless email OTP via Supabase Auth. */
export async function sendEmailOtp(email: string): Promise<void> {
  const supabase = getSupabase()
  if (!supabase) {
    throw new Error(ProductCopy.google.unavailable)
  }
  const normalized = normalizeEmail(email)
  if (!isValidEmail(normalized)) {
    throw new Error(ProductCopy.emailOtp.invalidEmail)
  }
  const { error } = await supabase.auth.signInWithOtp({
    email: normalized,
    options: {
      shouldCreateUser: true,
    },
  })
  if (error) {
    throw new Error(error.message || ProductCopy.emailOtp.sendFailed)
  }
}

/** Verify the 6-digit email OTP and establish a Supabase session. */
export async function verifyEmailOtp(email: string, code: string): Promise<void> {
  const supabase = getSupabase()
  if (!supabase) {
    throw new Error(ProductCopy.google.unavailable)
  }
  const normalized = normalizeEmail(email)
  if (!isValidEmail(normalized)) {
    throw new Error(ProductCopy.emailOtp.invalidEmail)
  }
  const token = normalizeEmailOtpCode(code)
  if (!isValidEmailOtpCode(token)) {
    throw new Error(ProductCopy.emailOtp.invalidCode)
  }
  const { error } = await supabase.auth.verifyOtp({
    email: normalized,
    token,
    type: 'email',
  })
  if (error) {
    throw new Error(error.message || ProductCopy.emailOtp.verifyFailed)
  }
}
