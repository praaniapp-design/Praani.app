import type { SupabaseClient } from '@supabase/supabase-js'
import { FunctionsHttpError } from '@supabase/supabase-js'
import { normalizeOrganizationEmail } from './organizationEmail'

type VerifyStatus = {
  ok?: boolean
  email?: string | null
  pendingEmail?: string | null
  verified?: boolean
  verifiedAt?: string | null
  sent?: boolean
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
}> {
  const data = await invokeVerify(supabase, { action: 'status' })
  return {
    email: data.email ?? null,
    pendingEmail: data.pendingEmail ?? null,
    verified: Boolean(data.verified),
    verifiedAt: data.verifiedAt ?? null,
  }
}

export async function sendOrgEmailVerifyLink(
  supabase: SupabaseClient,
  email: string
): Promise<void> {
  await invokeVerify(supabase, {
    action: 'send',
    email: normalizeOrganizationEmail(email),
  })
}

/** Confirm from deep link / app (token from email URL). */
export async function confirmOrgEmailVerifyToken(
  supabase: SupabaseClient,
  token: string
): Promise<{ email?: string }> {
  const data = await invokeVerify(supabase, { action: 'confirm', token })
  return { email: data.email ?? undefined }
}
