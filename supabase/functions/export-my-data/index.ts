/**
 * Download my data: every server row for the signed-in member (DPDP right to access).
 * Read-only. Leaves out secrets (PIN / recovery hashes, push keys). Never touches payments or OTP flows.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })

const HIDE = new Set([
  'pin_hash',
  'recovery_hash',
  'dob_hash',
  'p256dh',
  'auth',
  'pin_failed_attempts',
  'pin_locked_until',
])
const clean = (rows: Record<string, unknown>[] | null) =>
  (rows ?? []).map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !HIDE.has(k))))

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return json({ error: 'Unauthorized' }, 401)
  const url = Deno.env.get('SUPABASE_URL') ?? ''
  const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
    global: { headers: { Authorization: authHeader } },
  })
  const {
    data: { user },
    error,
  } = await userClient.auth.getUser()
  if (error || !user) return json({ error: 'Unauthorized' }, 401)
  const uid = user.id
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '')
  const by = async (table: string, col = 'user_id') => {
    const { data } = await admin.from(table).select('*').eq(col, uid).limit(5000)
    return clean(data as Record<string, unknown>[] | null)
  }
  const [profile, member, practice, appState, payments, claims, push] = await Promise.all([
    by('profiles', 'id'),
    by('member_accounts'),
    by('member_practice_daily'),
    by('user_app_state'),
    by('kit_payments'),
    by('welcome_kit_claims'),
    by('push_subscriptions'),
  ])
  return json({
    account: {
      id: uid,
      phone: user.phone ?? null,
      email: user.email ?? null,
      createdAt: user.created_at,
    },
    profile,
    member,
    practiceDaily: practice,
    savedAppState: appState,
    payments,
    earbudsClaims: claims,
    reminderDevices: push.map((p) => ({
      user_agent: p.user_agent,
      reminders_on: p.reminders_on,
      schedule: p.schedule,
      created_at: p.created_at,
    })),
  })
})
