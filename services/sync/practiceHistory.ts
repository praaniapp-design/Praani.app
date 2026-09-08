import type { SupabaseClient } from '@supabase/supabase-js'
import { getSupabase } from '../billing/supabase'
import { isBillingConfigured } from '../billing/billingConfig'
import { practiceDayKey } from '../../utils/practiceDayKey'

export type PracticeDay = {
  day: string
  sessions: number
  minutes: number
}

/**
 * Read back the server-side daily rollup written by `syncPracticeDailyRollup`.
 *
 * Long-range history lives here rather than in the synced `yoga` slice so the
 * cross-device JSON blob does not grow without bound. Local sessions stay
 * authoritative for recent days and for the per-practice breakdown, which the
 * rollup does not carry.
 */
export async function fetchPracticeHistory(
  client?: SupabaseClient,
  sinceDays = 400
): Promise<PracticeDay[]> {
  if (!isBillingConfigured()) {
    return []
  }
  const supabase = client ?? getSupabase()
  if (!supabase) {
    return []
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return []
  }

  const since = new Date()
  since.setDate(since.getDate() - sinceDays)

  const { data, error } = await supabase
    .from('member_practice_daily')
    .select('day, sessions, minutes')
    .eq('user_id', user.id)
    .gte('day', practiceDayKey(since))
    .order('day', { ascending: true })

  if (error || !data) {
    return []
  }

  return data.map((r) => ({
    day: String(r.day).slice(0, 10),
    sessions: Number(r.sessions) || 0,
    minutes: Number(r.minutes) || 0,
  }))
}
