import type { SupabaseClient } from '@supabase/supabase-js'
import { isGoogleMemberUsername } from '../auth/googleIdentity'
import { isValidIndianMobile } from './indianPhone'
import { resolveMembershipValidUntil } from './membershipPeriod'

const PRO_STATUSES = new Set(['active', 'trialing'])

export type EntitlementSnapshot = {
  isPro: boolean
  planExpiresAt: number | null
  linkedEmail: string | null
  username: string | null
  fullName?: string | null
}

export async function fetchEntitlements(supabase: SupabaseClient): Promise<EntitlementSnapshot> {
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser()
  if (userErr || !user) {
    return { isPro: false, planExpiresAt: null, linkedEmail: null, username: null, fullName: null }
  }

  const linkedEmail = user.email && !user.email.endsWith('@members.local') ? user.email : null

  const { data: member } = await supabase
    .from('member_accounts')
    .select('username, full_name')
    .eq('user_id', user.id)
    .maybeSingle()

  const rawUsername = member?.username ?? null
  const username =
    rawUsername && !isGoogleMemberUsername(rawUsername) && isValidIndianMobile(rawUsername)
      ? rawUsername
      : null
  const fullName = member?.full_name ?? null

  const { data: payments } = await supabase
    .from('kit_payments')
    .select('status, plan, period_end, created_at, updated_at')
    .eq('user_id', user.id)
    .eq('status', 'captured')

  const now = Date.now()
  let membershipEnd: number | null = null
  for (const row of payments ?? []) {
    const endDate = resolveMembershipValidUntil({
      plan: row.plan,
      periodEnd: row.period_end,
      paidAt: row.updated_at ?? row.created_at,
    })
    const end = endDate?.getTime() ?? null
    // A missing period_end is not an open-ended membership.
    if (end == null) {
      continue
    }
    if (end > now && (membershipEnd == null || end > membershipEnd)) {
      membershipEnd = end
    }
  }

  if (membershipEnd != null && membershipEnd > now) {
    return { isPro: true, planExpiresAt: membershipEnd, linkedEmail, username, fullName }
  }

  const { data, error } = await supabase
    .from('stripe_subscriptions')
    .select('status, current_period_end')
    .eq('user_id', user.id)

  if (error || !data?.length) {
    return { isPro: false, planExpiresAt: null, linkedEmail, username, fullName }
  }

  const proRows = data.filter((r) => PRO_STATUSES.has(r.status))
  if (!proRows.length) {
    return { isPro: false, planExpiresAt: null, linkedEmail, username, fullName }
  }

  let maxEnd: number | null = null
  for (const row of proRows) {
    if (!row.current_period_end) {
      continue
    }
    const t = new Date(row.current_period_end).getTime()
    if (!Number.isFinite(t)) {
      continue
    }
    if (maxEnd == null || t > maxEnd) {
      maxEnd = t
    }
  }

  if (maxEnd == null || maxEnd <= now) {
    return { isPro: false, planExpiresAt: null, linkedEmail, username, fullName }
  }

  return {
    isPro: true,
    planExpiresAt: maxEnd,
    linkedEmail,
    username,
    fullName,
  }
}
