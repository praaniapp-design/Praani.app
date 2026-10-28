import { hasConsent } from '../privacy/consent'
import type { SupabaseClient } from '@supabase/supabase-js'
import { practiceDayKey } from '../../utils/practiceDayKey'

type SessionRow = {
  completedAt: string
  durationMinutes?: number
}

/** Upsert today's / recent practice days for weekly–monthly Progress & ops views. */
export async function syncPracticeDailyRollup(
  supabase: SupabaseClient,
  sessions: SessionRow[]
): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || sessions.length === 0) {
    return
  }

  const byDay = new Map<string, { sessions: number; minutes: number }>()
  for (const s of sessions) {
    const day = practiceDayKey(s.completedAt)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
      continue
    }
    const cur = byDay.get(day) ?? { sessions: 0, minutes: 0 }
    cur.sessions += 1
    cur.minutes += Math.max(0, Math.round(s.durationMinutes ?? 0))
    byDay.set(day, cur)
  }

  const rows = Array.from(byDay.entries()).map(([day, v]) => ({
    user_id: user.id,
    day,
    sessions: v.sessions,
    minutes: v.minutes,
    updated_at: new Date().toISOString(),
  }))

  if (rows.length === 0 || !hasConsent('sync')) {
    return
  }

  await supabase.from('member_practice_daily').upsert(rows, { onConflict: 'user_id,day' })
}
