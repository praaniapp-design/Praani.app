import type { SupabaseClient } from '@supabase/supabase-js'
import { isValidIndianMobile, normalizeIndianMobile } from './indianPhone'
import type { MemberType } from '../../constants/MembershipPricing'

export type MemberProfile = {
  username: string | null
  fullName: string | null
  organizationName: string | null
  memberType: MemberType | null
  workEmail: string | null
}

type AuthPayload = MemberProfile & {
  ok?: boolean
  access_token?: string
  refresh_token?: string
  debugOtp?: string
  phone?: string
  error?: string
}

async function invokeMemberAuth(
  supabase: SupabaseClient,
  body: Record<string, unknown>
): Promise<AuthPayload> {
  const { data, error } = await supabase.functions.invoke<AuthPayload>('member-auth', { body })
  if (data?.error && !data.access_token) {
    throw new Error(data.error)
  }
  if (error) {
    throw new Error(data?.error ?? error.message ?? 'Account request failed')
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

export async function fetchMemberProfile(supabase: SupabaseClient): Promise<MemberProfile> {
  try {
    const data = await invokeMemberAuth(supabase, { action: 'me' })
    return {
      username: data.username ?? null,
      fullName: data.fullName ?? null,
      organizationName: data.organizationName ?? null,
      memberType: (data.memberType as MemberType | null) ?? null,
      workEmail: data.workEmail ?? null,
    }
  } catch {
    return {
      username: null,
      fullName: null,
      organizationName: null,
      memberType: null,
      workEmail: null,
    }
  }
}

export async function registerMember(
  supabase: SupabaseClient,
  fields: {
    fullName: string
    phone: string
    organizationName: string
    memberType: MemberType
  }
): Promise<MemberProfile> {
  const phone = normalizeIndianMobile(fields.phone)
  if (fields.fullName.trim().length < 2) {
    throw new Error('Enter your name.')
  }
  if (!isValidIndianMobile(phone)) {
    throw new Error('Enter a valid 10-digit Indian mobile number.')
  }
  if (!fields.organizationName.trim()) {
    throw new Error('Enter your organization.')
  }
  const data = await invokeMemberAuth(supabase, {
    action: 'register',
    phone,
    fullName: fields.fullName.trim(),
    organizationName: fields.organizationName.trim(),
    memberType: fields.memberType,
  })
  await applySession(supabase, data)
  if (!data.username) {
    throw new Error(data.error ?? 'Could not start membership.')
  }
  return {
    username: data.username,
    fullName: data.fullName ?? null,
    organizationName: data.organizationName ?? null,
    memberType: (data.memberType as MemberType | null) ?? null,
    workEmail: data.workEmail ?? null,
  }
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
  return {
    username: data.username ?? null,
    fullName: data.fullName ?? null,
    organizationName: data.organizationName ?? null,
    memberType: (data.memberType as MemberType | null) ?? null,
    workEmail: data.workEmail ?? null,
  }
}

export async function logoutMember(supabase: SupabaseClient): Promise<void> {
  await supabase.auth.signOut()
}
