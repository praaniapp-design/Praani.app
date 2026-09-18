import type { SupabaseClient } from '@supabase/supabase-js'
import { FunctionsHttpError } from '@supabase/supabase-js'
import { normalizeOrganizationEmail } from './organizationEmail'
import {
  claimEmailRetryOtp,
  claimEmailSendOtp,
  claimEmailVerifyOtp,
  isClaimEmailOtpConfigured,
} from '../auth/msg91ClaimEmailOtpWidget'

type VerifyStatus = {
  ok?: boolean
  email?: string | null
  pendingEmail?: string | null
  verified?: boolean
  verifiedAt?: string | null
  sent?: boolean
  prepared?: boolean
  maskedEmail?: string | null
  maskedPendingEmail?: string | null
  expiresInSec?: number
  resendAfterSec?: number
  error?: string
}

async function invokeErrorMessage(error: unknown, fallback: string): Promise<string> {
  if (error instanceof FunctionsHttpError) {
    try {
      const body = (await error.context.json()) as { error?: string }
      if (body?.error) {
        return body.error
      }
    } catch {
      // ignore parse errors
    }
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  return fallback
}

async function invokeVerify(
  supabase: SupabaseClient,
  body: Record<string, unknown>
): Promise<VerifyStatus> {
  const { data, error } = await supabase.functions.invoke<VerifyStatus>('verify-org-email', {
    body,
  })
  if (error) {
    throw new Error(await invokeErrorMessage(error, data?.error ?? 'Email verification failed'))
  }
  if (data?.error) {
    throw new Error(data.error)
  }
  return data ?? {}
}

export async function fetchOrgEmailVerifyStatus(supabase: SupabaseClient): Promise<{
  email: string | null
  pendingEmail: string | null
  verified: boolean
  verifiedAt: string | null
  maskedEmail: string | null
  maskedPendingEmail: string | null
}> {
  const data = await invokeVerify(supabase, { action: 'status' })
  return {
    email: data.email ?? null,
    pendingEmail: data.pendingEmail ?? null,
    verified: Boolean(data.verified),
    verifiedAt: data.verifiedAt ?? null,
    maskedEmail: data.maskedEmail ?? null,
    maskedPendingEmail: data.maskedPendingEmail ?? null,
  }
}

/** @deprecated Magic-link path — claim UI uses sendOrgEmailOtp instead. Kept for old links. */
export async function sendOrgEmailVerifyLink(
  supabase: SupabaseClient,
  email: string
): Promise<void> {
  await invokeVerify(supabase, {
    action: 'send',
    email: normalizeOrganizationEmail(email),
  })
}

/**
 * Prepare claim session on server, then send MSG91 email OTP via claim widget
 * (browser — same path as MSG91 demo). Mobile OTP widget is not used.
 */
export async function sendOrgEmailOtp(
  supabase: SupabaseClient,
  email: string
): Promise<{ maskedEmail: string; resendAfterSec: number; alreadyVerified: boolean }> {
  if (!isClaimEmailOtpConfigured()) {
    throw new Error('Claim email OTP is not configured.')
  }
  const normalized = normalizeOrganizationEmail(email)
  const data = await invokeVerify(supabase, {
    action: 'send-otp',
    email: normalized,
  })
  // Client widget actually delivers the OTP (server only prepared pending)
  await claimEmailSendOtp(normalized)
  return {
    maskedEmail: data.maskedEmail ?? maskLocal(normalized),
    resendAfterSec: data.resendAfterSec ?? 30,
    alreadyVerified: false,
  }
}

/** Resend MSG91 email OTP (30s client cooldown; server rate-limited prepare). */
export async function resendOrgEmailOtp(
  supabase: SupabaseClient,
  email: string
): Promise<{ maskedEmail: string; resendAfterSec: number }> {
  if (!isClaimEmailOtpConfigured()) {
    throw new Error('Claim email OTP is not configured.')
  }
  const normalized = normalizeOrganizationEmail(email)
  const data = await invokeVerify(supabase, {
    action: 'resend-otp',
    email: normalized,
  })
  try {
    await claimEmailRetryOtp()
  } catch {
    // Retry may fail if no prior reqId in this tab — send a fresh OTP
    await claimEmailSendOtp(normalized)
  }
  return {
    maskedEmail: data.maskedEmail ?? maskLocal(normalized),
    resendAfterSec: data.resendAfterSec ?? 30,
  }
}

/**
 * Verify 4-digit OTP in the claim email widget, then bind JWT on the server.
 * Call only when the user taps Verify — never auto-fire on digit entry.
 */
export async function verifyOrgEmailOtp(
  supabase: SupabaseClient,
  email: string,
  otp: string
): Promise<{ email: string; maskedEmail: string }> {
  if (!isClaimEmailOtpConfigured()) {
    throw new Error('Claim email OTP is not configured.')
  }
  const normalized = normalizeOrganizationEmail(email)
  const digits = String(otp ?? '').replace(/\D/g, '')
  const { accessToken } = await claimEmailVerifyOtp(digits)
  const data = await invokeVerify(supabase, {
    action: 'verify-otp',
    email: normalized,
    accessToken,
  })
  const resolved = data.email ?? normalized
  return {
    email: resolved,
    maskedEmail: data.maskedEmail ?? maskLocal(resolved),
  }
}

/** Confirm from deep link / app (token from email URL) — legacy magic link. */
export async function confirmOrgEmailVerifyToken(
  supabase: SupabaseClient,
  token: string
): Promise<{ email?: string }> {
  const data = await invokeVerify(supabase, { action: 'confirm', token })
  return { email: data.email ?? undefined }
}

function maskLocal(email: string): string {
  const e = normalizeOrganizationEmail(email)
  const at = e.indexOf('@')
  if (at < 1) {
    return '***'
  }
  return `${e.slice(0, 1)}***@${e.slice(at + 1)}`
}
