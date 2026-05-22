import type { SupabaseClient } from '@supabase/supabase-js'

const PRO_STATUSES = new Set(['active', 'trialing'])

export type EntitlementSnapshot = {
  isPro: boolean
  planExpiresAt: number | null
  linkedEmail: string | null
}

export async function fetchEntitlements(supabase: SupabaseClient): Promise<EntitlementSnapshot> {
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser()
  if (userErr || !user) {
    return { isPro: false, planExpiresAt: null, linkedEmail: null }
  }

  const linkedEmail = user.email ?? null

  const { data, error } = await supabase
    .from('stripe_subscriptions')
    .select('status, current_period_end')
    .eq('user_id', user.id)

  if (error || !data?.length) {
    return { isPro: false, planExpiresAt: null, linkedEmail }
  }

  const proRows = data.filter((r) => PRO_STATUSES.has(r.status))
  if (!proRows.length) {
    return { isPro: false, planExpiresAt: null, linkedEmail }
  }

  let maxEnd: number | null = null
  for (const row of proRows) {
    if (!row.current_period_end) continue
    const t = new Date(row.current_period_end).getTime()
    if (!Number.isFinite(t)) continue
    if (maxEnd == null || t > maxEnd) maxEnd = t
  }

  return {
    isPro: true,
    planExpiresAt: maxEnd,
    linkedEmail,
  }
}
