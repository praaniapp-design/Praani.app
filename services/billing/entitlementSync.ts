import type { SupabaseClient } from '@supabase/supabase-js'

const PRO_STATUSES = new Set(['active', 'trialing'])

export type EntitlementSnapshot = {
  isPro: boolean
  planExpiresAt: number | null
  linkedEmail: string | null
  username: string | null
  fullName?: string | null
}

function periodEndMs(
  value: string | null | undefined,
  fallbackCreated?: string | null
): number | null {
  if (value) {
    const t = new Date(value).getTime()
    if (Number.isFinite(t)) {
      return t
    }
  }
  if (fallbackCreated) {
    const created = new Date(fallbackCreated).getTime()
    if (Number.isFinite(created)) {
      return created + 365 * 24 * 60 * 60 * 1000
    }
  }
  return null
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

  const username = member?.username ?? null
  const fullName = member?.full_name ?? null

  const { data: payments } = await supabase
    .from('kit_payments')
    .select('status, period_end, created_at')
    .eq('user_id', user.id)
    .eq('status', 'captured')

  const now = Date.now()
  let membershipEnd: number | null = null
  for (const row of payments ?? []) {
    const end = periodEndMs(row.period_end, row.created_at)
    if (end == null) {
      membershipEnd = membershipEnd == null ? now + 365 * 24 * 60 * 60 * 1000 : membershipEnd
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

  return {
    isPro: true,
    planExpiresAt: maxEnd,
    linkedEmail,
    username,
    fullName,
  }
}
