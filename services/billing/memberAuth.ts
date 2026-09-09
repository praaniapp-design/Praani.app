import type { SupabaseClient } from '@supabase/supabase-js'
import { isValidIndianMobile, isValidDob, normalizeDob, normalizeIndianMobile } from './indianPhone'
import { isValidPin } from './memberUsername'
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
    organizationName: string
    billingAddress: string
    billingAddressLine2?: string
    billingCity: string
    billingState: string
    billingPincode: string
    billingMobile: string
    billingEmployeeId: string
    workEmail?: string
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
    organizationName: fields.organizationName.trim(),
    billingAddress: fields.billingAddress.trim(),
    billingAddressLine2: fields.billingAddressLine2?.trim() ?? '',
    billingCity: fields.billingCity.trim(),
    billingState: fields.billingState.trim(),
    billingPincode: fields.billingPincode.trim(),
    billingMobile: fields.billingMobile.trim(),
    billingEmployeeId: fields.billingEmployeeId.trim(),
    workEmail: fields.workEmail?.trim() ?? '',
  })
  if (!data.ok) {
    throw new Error(data.error ?? 'Could not save billing details.')
  }
  return {
    organizationName: data.organizationName ?? fields.organizationName.trim(),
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
    billingEmployeeId: data.billingEmployeeId ?? fields.billingEmployeeId.trim(),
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

export async function registerMember(
  supabase: SupabaseClient,
  fields: {
    fullName: string
    phone: string
    organizationName?: string
    memberType: MemberType
    workEmail?: string
    pin?: string
    dob?: string
    installId?: string
  }
): Promise<MemberProfile> {
  const phone = normalizeIndianMobile(fields.phone)
  const dob = fields.dob ? normalizeDob(fields.dob) : null
  if (fields.fullName.trim().length < 2) {
    throw new Error('Enter your name.')
  }
  if (!isValidIndianMobile(phone)) {
    throw new Error('Enter a valid mobile number.')
  }
  if (fields.memberType === 'corporate' && !fields.organizationName?.trim()) {
    throw new Error('Enter your organization name.')
  }
  if (fields.pin && !isValidPin(fields.pin)) {
    throw new Error('PIN must be 4–6 digits.')
  }
  if (fields.dob && !dob) {
    throw new Error('Enter a valid date of birth.')
  }
  const data = await invokeMemberAuth(supabase, {
    action: 'register',
    phone,
    fullName: fields.fullName.trim(),
    organizationName: fields.organizationName?.trim() ?? '',
    memberType: fields.memberType,
    workEmail: fields.workEmail?.trim() ?? '',
    pin: fields.pin?.trim() ?? '',
    dob: dob ?? '',
    installId: fields.installId ?? '',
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

export async function unlockMember(
  supabase: SupabaseClient,
  fields: { phone: string; pin: string; installId?: string }
): Promise<MemberProfile> {
  const phone = normalizeIndianMobile(fields.phone)
  if (!isValidIndianMobile(phone) || !isValidPin(fields.pin)) {
    throw new Error('Enter mobile and PIN.')
  }
  const data = await invokeMemberAuth(supabase, {
    action: 'unlock',
    phone,
    pin: fields.pin.trim(),
    installId: fields.installId ?? '',
  })
  await applySession(supabase, data)
  return toProfile(data)
}

export async function resetMemberPin(
  supabase: SupabaseClient,
  fields: { phone: string; dob: string; newPin: string }
): Promise<MemberProfile> {
  const phone = normalizeIndianMobile(fields.phone)
  const dob = normalizeDob(fields.dob)
  if (!isValidIndianMobile(phone) || !dob || !isValidPin(fields.newPin)) {
    throw new Error('Enter mobile, date of birth, and a new PIN.')
  }
  const data = await invokeMemberAuth(supabase, {
    action: 'reset-pin',
    phone,
    dob,
    newPin: fields.newPin.trim(),
  })
  await applySession(supabase, data)
  return toProfile(data)
}

/** Change PIN when the current PIN is known (does not need date of birth). */
export async function changeMemberPin(
  supabase: SupabaseClient,
  fields: { phone: string; currentPin: string; newPin: string }
): Promise<MemberProfile> {
  const phone = normalizeIndianMobile(fields.phone)
  if (!isValidIndianMobile(phone) || !isValidPin(fields.currentPin) || !isValidPin(fields.newPin)) {
    throw new Error('Enter mobile, current PIN, and a new PIN.')
  }
  if (fields.currentPin.trim() === fields.newPin.trim()) {
    throw new Error('Choose a new PIN that is different from the current one.')
  }
  const data = await invokeMemberAuth(supabase, {
    action: 'change-pin',
    phone,
    currentPin: fields.currentPin.trim(),
    newPin: fields.newPin.trim(),
  })
  await applySession(supabase, data)
  return toProfile(data)
}

export async function submitPinSupportRequest(
  supabase: SupabaseClient,
  fields: {
    fullName: string
    phone: string
    organizationName?: string
    organizationEmail?: string
    note?: string
  }
): Promise<{ requestId: string }> {
  const data = await invokeMemberAuth(supabase, {
    action: 'support-reset',
    fullName: fields.fullName.trim(),
    phone: normalizeIndianMobile(fields.phone),
    organizationName: fields.organizationName?.trim() ?? '',
    organizationEmail: fields.organizationEmail?.trim() ?? '',
    note: fields.note?.trim() ?? '',
  })
  if (!data.requestId) {
    throw new Error(data.error ?? 'Could not submit request.')
  }
  return { requestId: data.requestId }
}

export async function setMemberPinWhileLoggedIn(
  supabase: SupabaseClient,
  fields: { pin: string; dob: string }
): Promise<void> {
  if (!isValidPin(fields.pin) || !isValidDob(fields.dob)) {
    throw new Error('Enter a valid PIN and date of birth.')
  }
  await invokeMemberAuth(supabase, {
    action: 'set-pin',
    pin: fields.pin.trim(),
    dob: normalizeDob(fields.dob),
  })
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

export async function logoutMember(supabase: SupabaseClient): Promise<void> {
  await supabase.auth.signOut()
}
