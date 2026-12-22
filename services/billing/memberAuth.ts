import type { SupabaseClient } from '@supabase/supabase-js'
import { isValidIndianMobile, normalizeIndianMobile } from './indianPhone'
import { getOrCreateInstallId } from './installId'
import { edgeFunctionErrorMessage } from './edgeFunctionError'
import type { MemberType } from '../../constants/MembershipPricing'

export type MemberProfile = {
  username: string | null
  fullName: string | null
  organizationName: string | null
  memberType: MemberType | null
  workEmail: string | null
  workEmailVerified?: boolean
  workEmailVerifiedAt?: string | null
  hasPin?: boolean
  billingCity?: string | null
  billingState?: string | null
  billingAddress?: string | null
  billingAddressLine2?: string | null
  billingPincode?: string | null
  billingMobile?: string | null
  billingEmployeeId?: string | null
  authEmail?: string | null
  authProvider?: 'google' | 'email' | 'phone' | null
  reminderMobile?: string | null
  needsMobile?: boolean
}

type AuthPayload = MemberProfile & {
  ok?: boolean
  access_token?: string
  refresh_token?: string
  error?: string
  exists?: boolean
  hasPin?: boolean
  needsSupport?: boolean
  requestId?: string
  workEmailVerified?: boolean
  workEmailVerifiedAt?: string | null
  billingCity?: string | null
  billingState?: string | null
  billingAddress?: string | null
  billingAddressLine2?: string | null
  billingPincode?: string | null
  billingMobile?: string | null
  billingEmployeeId?: string | null
  pinUpdated?: boolean
  signInAgain?: boolean
  authEmail?: string | null
  authProvider?: 'google' | 'email' | 'phone' | null
  reminderMobile?: string | null
  needsMobile?: boolean
}

async function invokeMemberAuth(
  supabase: SupabaseClient,
  body: Record<string, unknown>
): Promise<AuthPayload> {
  const { data, error } = await supabase.functions.invoke<AuthPayload>('member-auth', { body })
  if (data?.error && !data.access_token && data.ok !== true) {
    throw new Error(data.error)
  }
  if (error) {
    throw new Error(await edgeFunctionErrorMessage(error, data?.error ?? 'Account request failed'))
  }
  if (!data) {
    throw new Error('Empty auth response')
  }
  return data
}

async function applySession(supabase: SupabaseClient, payload: AuthPayload): Promise<void> {
  if (!payload.access_token || !payload.refresh_token) {
    return
  }
  const { error } = await supabase.auth.setSession({
    access_token: payload.access_token,
    refresh_token: payload.refresh_token,
  })
  if (error) {
    throw new Error(error.message)
  }
}

function toProfile(data: AuthPayload): MemberProfile {
  return {
    username: data.username ?? null,
    fullName: data.fullName ?? null,
    organizationName: data.organizationName ?? null,
    memberType: (data.memberType as MemberType | null) ?? null,
    workEmail: data.workEmail ?? null,
    workEmailVerified: Boolean(data.workEmailVerified),
    workEmailVerifiedAt: data.workEmailVerifiedAt ?? null,
    hasPin: data.hasPin,
    billingCity: data.billingCity ?? null,
    billingState: data.billingState ?? null,
    billingAddress: data.billingAddress ?? null,
    billingAddressLine2: data.billingAddressLine2 ?? null,
    billingPincode: data.billingPincode ?? null,
    billingMobile: data.billingMobile ?? null,
    billingEmployeeId: data.billingEmployeeId ?? null,
    authEmail: data.authEmail ?? null,
    authProvider: data.authProvider ?? null,
    reminderMobile: data.reminderMobile ?? null,
    needsMobile: data.needsMobile,
  }
}

export async function fetchMemberProfile(supabase: SupabaseClient): Promise<MemberProfile> {
  try {
    const data = await invokeMemberAuth(supabase, { action: 'me' })
    return toProfile(data)
  } catch {
    return {
      username: null,
      fullName: null,
      organizationName: null,
      memberType: null,
      workEmail: null,
      workEmailVerified: false,
      workEmailVerifiedAt: null,
    }
  }
}

export async function saveBillingDetails(
  supabase: SupabaseClient,
  fields: {
    organizationName?: string
    billingAddress: string
    billingAddressLine2?: string
    billingCity: string
    billingState: string
    billingPincode: string
    billingMobile: string
    billingEmployeeId?: string
    workEmail?: string
    /** Ticked the work-email declaration (saved with a time and version). */
    workEmailDeclared?: boolean
  }
): Promise<{
  organizationName: string
  billingAddress: string
  billingAddressLine2: string
  billingCity: string
  billingState: string
  billingPincode: string
  billingMobile: string
  billingEmployeeId: string
  workEmail: string | null
}> {
  const data = await invokeMemberAuth(supabase, {
    action: 'save-billing-details',
    organizationName: fields.organizationName?.trim() ?? '',
    billingAddress: fields.billingAddress.trim(),
    billingAddressLine2: fields.billingAddressLine2?.trim() ?? '',
    billingCity: fields.billingCity.trim(),
    billingState: fields.billingState.trim(),
    billingPincode: fields.billingPincode.trim(),
    billingMobile: fields.billingMobile.trim(),
    billingEmployeeId: fields.billingEmployeeId?.trim() ?? '',
    workEmail: fields.workEmail?.trim() ?? '',
    workEmailDeclared: fields.workEmailDeclared === true,
  })
  if (!data.ok) {
    throw new Error(data.error ?? 'Could not save billing details.')
  }
  return {
    organizationName: data.organizationName ?? fields.organizationName?.trim() ?? '',
    billingAddress: data.billingAddress ?? fields.billingAddress.trim(),
    billingAddressLine2: String(
      (data as { billingAddressLine2?: string }).billingAddressLine2 ??
        fields.billingAddressLine2 ??
        ''
    ),
    billingCity: String(
      (data as { billingCity?: string }).billingCity ?? fields.billingCity.trim()
    ),
    billingState: String(
      (data as { billingState?: string }).billingState ?? fields.billingState.trim()
    ),
    billingPincode: String(
      (data as { billingPincode?: string }).billingPincode ?? fields.billingPincode.trim()
    ),
    billingMobile: data.billingMobile ?? fields.billingMobile.trim(),
    billingEmployeeId: data.billingEmployeeId ?? fields.billingEmployeeId?.trim() ?? '',
    workEmail: (data.workEmail as string | null | undefined) ?? fields.workEmail?.trim() ?? null,
  }
}

export async function checkMemberPhone(
  supabase: SupabaseClient,
  phone: string
): Promise<{ exists: boolean; hasPin: boolean }> {
  const data = await invokeMemberAuth(supabase, {
    action: 'check-phone',
    phone: normalizeIndianMobile(phone),
  })
  return { exists: Boolean(data.exists), hasPin: Boolean(data.hasPin) }
}

/** Server-side MSG91 verifyAccessToken — binds widget JWT to phone + install. */
export async function verifyMemberOtpToken(
  supabase: SupabaseClient,
  fields: { phone: string; accessToken: string; installId?: string }
): Promise<{ phoneVerified: boolean; exists: boolean; hasPin: boolean; phone: string }> {
  const phone = normalizeIndianMobile(fields.phone)
  if (!isValidIndianMobile(phone)) {
    throw new Error('Enter a valid mobile number.')
  }
  if (!fields.accessToken?.trim()) {
    throw new Error('Missing OTP verification token.')
  }
  const data = await invokeMemberAuth(supabase, {
    action: 'verify-otp-token',
    phone,
    accessToken: fields.accessToken.trim(),
    installId: fields.installId ?? '',
  })
  return {
    phoneVerified: Boolean(data.ok),
    exists: Boolean(data.exists),
    hasPin: Boolean(data.hasPin),
    phone,
  }
}

/**
 * One path after the SMS widget says "code OK":
 * 1. The server checks the one-time MSG91 token (with this install id) — the only proof we trust.
 * 2. A returning member then signs in on the install attestation the server just recorded
 *    (empty token: the one-time code is never sent twice).
 * A new person gets { exists: false }; Pay Now later registers on the same attestation, so no
 * second SMS. Throws a clear error when the server rejects the code.
 */
export async function verifyOtpThenSignIn(
  supabase: SupabaseClient,
  fields: { phone: string; accessToken: string; installId: string }
): Promise<{ exists: boolean; profile: MemberProfile | null }> {
  let verified: { phoneVerified: boolean; exists: boolean }
  try {
    verified = await verifyMemberOtpToken(supabase, fields)
  } catch (e) {
    const msg = e instanceof Error ? e.message : ''
    if (/too many/i.test(msg)) throw e
    throw new Error(
      msg && msg !== 'Edge Function returned a non-2xx status code'
        ? msg
        : 'We could not confirm that code. Please request a new one.'
    )
  }
  if (!verified.phoneVerified) {
    throw new Error('We could not confirm that code. Please request a new one.')
  }
  if (!verified.exists) return { exists: false, profile: null }
  const profile = await loginMemberWithOtp(supabase, {
    phone: fields.phone,
    accessToken: '',
    installId: fields.installId,
  })
  return { exists: true, profile }
}

/** Sign in with MSG91-verified OTP, or same-install onboarding attestation. */
export async function loginMemberWithOtp(
  supabase: SupabaseClient,
  fields: { phone: string; accessToken?: string; installId?: string }
): Promise<MemberProfile> {
  const phone = normalizeIndianMobile(fields.phone)
  if (!isValidIndianMobile(phone)) {
    throw new Error('Enter a valid mobile number.')
  }
  const data = await invokeMemberAuth(supabase, {
    action: 'otp-login',
    phone,
    accessToken: fields.accessToken?.trim() ?? '',
    installId: fields.installId ?? '',
  })
  await applySession(supabase, data)
  return toProfile(data)
}

export async function registerMember(
  supabase: SupabaseClient,
  fields: {
    fullName: string
    phone: string
    organizationName?: string
    memberType: MemberType
    workEmail?: string
    /** Ticked the work-email declaration (saved with a time and version). */
    workEmailDeclared?: boolean
    installId?: string
    /** MSG91 widget JWT from verifyOtp — required when MSG91_REQUIRE_OTP=true on server. */
    accessToken?: string
  }
): Promise<MemberProfile> {
  const phone = normalizeIndianMobile(fields.phone)
  if (fields.fullName.trim().length < 2) {
    throw new Error('Enter your name.')
  }
  if (!isValidIndianMobile(phone)) {
    throw new Error('Enter a valid mobile number.')
  }
  if (fields.memberType === 'corporate' && !fields.organizationName?.trim()) {
    throw new Error('Enter your organization name.')
  }
  const data = await invokeMemberAuth(supabase, {
    action: 'register',
    phone,
    fullName: fields.fullName.trim(),
    organizationName: fields.organizationName?.trim() ?? '',
    memberType: fields.memberType,
    workEmail: fields.workEmail?.trim() ?? '',
    workEmailDeclared: fields.workEmailDeclared === true,
    installId: fields.installId ?? '',
    accessToken: fields.accessToken?.trim() ?? '',
  })
  await applySession(supabase, data)
  if (!data.username) {
    throw new Error(data.error ?? 'Could not start membership.')
  }
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session?.access_token) {
    throw new Error('Could not start a signed-in session. Try again.')
  }
  return toProfile(data)
}

export async function updateMemberProfile(
  supabase: SupabaseClient,
  fields: { memberType: MemberType; fullName?: string; organizationName?: string }
): Promise<MemberProfile> {
  const data = await invokeMemberAuth(supabase, {
    action: 'update-profile',
    memberType: fields.memberType,
    fullName: fields.fullName ?? '',
    ...(fields.organizationName !== undefined ? { organizationName: fields.organizationName } : {}),
  })
  return toProfile(data)
}

/** Convenience: update only the member's display name on member_accounts. */
export async function updateMemberName(supabase: SupabaseClient, fullName: string): Promise<void> {
  const trimmed = fullName.trim()
  if (trimmed.length < 1) {
    return
  }
  await invokeMemberAuth(supabase, {
    action: 'update-profile',
    fullName: trimmed,
  })
}

export async function logoutMember(supabase: SupabaseClient): Promise<void> {
  await supabase.auth.signOut()
}

/** Attach the current Google session to member_accounts. Does not replace the session. */
export async function linkGoogleMember(supabase: SupabaseClient): Promise<MemberProfile> {
  const data = await invokeMemberAuth(supabase, {
    action: 'link-google',
    installId: await getOrCreateInstallId(),
  })
  if (data.ok === false) {
    throw new Error(data.error ?? 'Could not start a signed-in session.')
  }
  return toProfile(data)
}

/** Optional mobile for reminders. Not a sign-in factor. */
export async function saveReminderMobile(supabase: SupabaseClient, phone: string): Promise<void> {
  const digits = normalizeIndianMobile(phone)
  if (!isValidIndianMobile(digits)) {
    throw new Error('Enter a valid mobile number.')
  }
  const data = await invokeMemberAuth(supabase, {
    action: 'save-reminder-mobile',
    phone: digits,
  })
  if (!data.ok) {
    throw new Error(data.error ?? 'Could not save your mobile.')
  }
}

/** Name, organization, and work-email declaration before a Google checkout. */
export async function saveJoinIdentity(
  supabase: SupabaseClient,
  fields: {
    fullName: string
    organizationName?: string
    workEmail?: string
    workEmailDeclared?: boolean
  }
): Promise<void> {
  await invokeMemberAuth(supabase, {
    action: 'update-profile',
    fullName: fields.fullName.trim(),
    organizationName: fields.organizationName?.trim() ?? '',
    workEmail: fields.workEmail?.trim() ?? '',
    workEmailDeclared: fields.workEmailDeclared === true,
  })
}
