/**
 * Google sign-in membership.
 * The auth user already exists (Supabase OAuth). We attach member, payment,
 * and claim rows to that user id and the Google email. We never replace the
 * Google session with a password login.
 */
import { cleanPhone, isValidIndianMobile } from './indianPhone.ts'

type Identity = { provider?: string }

export type GoogleAuthUser = {
  id: string
  email?: string | null
  app_metadata?: { provider?: string } | null
  identities?: Identity[] | null
  user_metadata?: Record<string, unknown> | null
}

// Supabase query builders are thenable and loosely chained. Keep the surface small.
// deno-lint-ignore no-explicit-any
type Admin = { from: (table: string) => any }

export type AuthProviderKind = 'google' | 'email'

export type GoogleMemberOk = {
  ok: true
  username: string
  fullName: string | null
  organizationName: string | null
  memberType: string | null
  workEmail: string | null
  authEmail: string
  authProvider: AuthProviderKind
  needsMobile: boolean
}

export type GoogleMemberResult = GoogleMemberOk | { ok: false; error: string; status: number }

/** Stable username that fits member_accounts (3–24, starts alphanumeric). Not a phone. */
export function googleMemberUsername(userId: string): string {
  const hex = String(userId ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
  const body = `${hex}00000000000000000000000`.slice(0, 23)
  return `g${body}`
}

export function isGoogleMemberUsername(username: string | null | undefined): boolean {
  return typeof username === 'string' && /^g[a-z0-9]{23}$/.test(username)
}

export function isGoogleAuthUser(user: GoogleAuthUser | null | undefined): boolean {
  if (!user) return false
  if (String(user.app_metadata?.provider ?? '') === 'google') return true
  return (user.identities ?? []).some((identity) => identity?.provider === 'google')
}

export function isEmailOtpAuthUser(user: GoogleAuthUser | null | undefined): boolean {
  if (!user || !authEmailOf(user)) return false
  if (String(user.app_metadata?.provider ?? '') === 'email') return true
  return (user.identities ?? []).some((identity) => identity?.provider === 'email')
}

export function isEmailOrGoogleAuthUser(user: GoogleAuthUser | null | undefined): boolean {
  return isGoogleAuthUser(user) || isEmailOtpAuthUser(user)
}

export function authProviderOf(user: GoogleAuthUser | null | undefined): AuthProviderKind | null {
  if (isGoogleAuthUser(user)) return 'google'
  if (isEmailOtpAuthUser(user)) return 'email'
  return null
}

/** Real inbox from the provider. Synthetic phone logins stay out. */
export function authEmailOf(user: { email?: string | null } | null | undefined): string | null {
  const email = String(user?.email ?? '')
    .trim()
    .toLowerCase()
    .slice(0, 160)
  if (!email || !email.includes('@') || email.endsWith('@members.local')) return null
  return email
}

export function googleDisplayName(user: GoogleAuthUser): string {
  const meta = user.user_metadata ?? {}
  return String(meta.full_name ?? meta.name ?? '')
    .trim()
    .slice(0, 80)
}

export function memberNeedsMobile(row: {
  username?: unknown
  reminder_mobile?: unknown
  billing_mobile?: unknown
}): boolean {
  const candidates = [row.reminder_mobile, row.billing_mobile, row.username]
  for (const raw of candidates) {
    if (isValidIndianMobile(cleanPhone(raw))) return false
  }
  return true
}

function asText(value: unknown): string | null {
  const text = String(value ?? '').trim()
  return text || null
}

export async function ensureGoogleMember(
  admin: Admin,
  user: GoogleAuthUser,
  installId?: string | null
): Promise<GoogleMemberResult> {
  const provider = authProviderOf(user)
  if (!provider) {
    return { ok: false, error: 'Continue with Google or email to use this sign-in.', status: 403 }
  }
  const email = authEmailOf(user)
  if (!email) {
    return { ok: false, error: 'Sign-in did not include an email address.', status: 400 }
  }

  const nowIso = new Date().toISOString()
  const name = googleDisplayName(user)
  const install = String(installId ?? '')
    .trim()
    .slice(0, 64)

  const { data: existing, error: findErr } = await admin
    .from('member_accounts')
    .select(
      'user_id, username, full_name, organization_name, member_type, work_email, auth_email, reminder_mobile, billing_mobile'
    )
    .eq('user_id', user.id)
    .maybeSingle()
  if (findErr) {
    console.error('ensureGoogleMember: lookup failed', findErr.message)
    return { ok: false, error: 'Could not save your account.', status: 500 }
  }

  if (existing?.user_id) {
    const patch: Record<string, unknown> = {
      auth_email: email,
      auth_provider: provider,
      updated_at: nowIso,
    }
    if (install) patch.last_install_id = install
    if (!asText(existing.full_name) && name) patch.full_name = name
    const { error: updErr } = await admin.from('member_accounts').update(patch).eq('user_id', user.id)
    if (updErr) {
      console.error('ensureGoogleMember: update failed', updErr.message)
      return { ok: false, error: 'Could not save your account.', status: 500 }
    }
    return {
      ok: true,
      username: String(existing.username ?? googleMemberUsername(user.id)),
      fullName: asText(existing.full_name) || name || null,
      organizationName: asText(existing.organization_name),
      memberType: asText(existing.member_type),
      workEmail: asText(existing.work_email),
      authEmail: email,
      authProvider: provider,
      needsMobile: memberNeedsMobile(existing),
    }
  }

  const { data: taken, error: emailErr } = await admin
    .from('member_accounts')
    .select('user_id')
    .eq('auth_email', email)
    .maybeSingle()
  if (emailErr) {
    console.error('ensureGoogleMember: email lookup failed', emailErr.message)
    return { ok: false, error: 'Could not save your account.', status: 500 }
  }
  if (taken?.user_id && String(taken.user_id) !== user.id) {
    return { ok: false, error: 'This email is already registered.', status: 409 }
  }

  const username = googleMemberUsername(user.id)
  const { error: insertErr } = await admin.from('member_accounts').upsert(
    {
      user_id: user.id,
      username,
      full_name: name || null,
      auth_email: email,
      auth_provider: provider,
      last_install_id: install || null,
    },
    { onConflict: 'user_id', ignoreDuplicates: true }
  )
  if (insertErr) {
    const isDuplicate =
      insertErr.code === '23505' ||
      String(insertErr.message ?? '')
        .toLowerCase()
        .includes('duplicate key')
    if (!isDuplicate) {
      console.error('ensureGoogleMember: insert failed', insertErr.message)
      return { ok: false, error: 'Could not create your account.', status: 500 }
    }
  }

  const { data: saved, error: reloadErr } = await admin
    .from('member_accounts')
    .select(
      'user_id, username, full_name, organization_name, member_type, work_email, auth_email, reminder_mobile, billing_mobile'
    )
    .eq('user_id', user.id)
    .maybeSingle()
  if (reloadErr || !saved?.user_id) {
    console.error('ensureGoogleMember: reload failed', reloadErr?.message ?? 'missing row')
    return { ok: false, error: 'Could not create your account.', status: 500 }
  }

  return {
    ok: true,
    username: String(saved.username ?? username),
    fullName: asText(saved.full_name) || name || null,
    organizationName: asText(saved.organization_name),
    memberType: asText(saved.member_type),
    workEmail: asText(saved.work_email),
    authEmail: email,
    authProvider: provider,
    needsMobile: memberNeedsMobile(saved),
  }
}

export const ensureSessionMember = ensureGoogleMember
