/**
 * Delete the signed-in member's own account. Body: { confirm: "DELETE" }.
 *
 * Removes profile, practice history, saved app state, reminders and login details. Keeps payment and
 * invoice records (a legal requirement): when any exist, the login is renamed and locked instead of
 * deleted, and a finished earbuds claim has its name, mobile and address blanked. A parcel that is still
 * on its way blocks deletion (409) so it can still be delivered.
 * Does not touch the payment functions or the OTP login flow.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import {
  ANON_NAME,
  anonymizedEmail,
  authAction,
  claimBlocksDeletion,
  isConfirmed,
  scrubbedClaimFields,
} from '../_shared/deleteAccountRules.ts'

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return json({ error: 'Unauthorized' }, 401)

  const url = Deno.env.get('SUPABASE_URL') ?? ''
  const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
    global: { headers: { Authorization: authHeader } },
  })
  const {
    data: { user },
    error: userErr,
  } = await userClient.auth.getUser()
  if (userErr || !user) return json({ error: 'Unauthorized' }, 401)

  const body = await req.json().catch(() => ({}))
  if (!isConfirmed(body)) return json({ error: 'Type DELETE to confirm.' }, 400)

  const uid = user.id
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '')

  const { data: claims, error: claimsErr } = await admin
    .from('welcome_kit_claims')
    .select('id, status')
    .eq('user_id', uid)
  if (claimsErr) return json({ error: 'Could not check your account. Try again.' }, 500)
  if ((claims ?? []).some((c) => claimBlocksDeletion(c.status))) {
    return json(
      {
        error:
          'Your earbuds are still on their way, so we need to keep the delivery address until they arrive. Contact support to delete now.',
        code: 'claim_in_progress',
      },
      409
    )
  }

  const count = async (table: string): Promise<number> => {
    const { count: n } = await admin
      .from(table)
      .select('id', { count: 'exact', head: true })
      .eq('user_id', uid)
    return n ?? 0
  }
  const [payments, subscriptions] = await Promise.all([count('kit_payments'), count('stripe_subscriptions')])
  const retained = { payments, claims: (claims ?? []).length, subscriptions }

  // Phone used as the login name, so one-time codes and support records for it can go too.
  const { data: member } = await admin
    .from('member_accounts')
    .select('username')
    .eq('user_id', uid)
    .maybeSingle()
  const phone = member?.username ? String(member.username) : ''

  const failures: string[] = []
  const run = async (label: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p
    if (error) {
      console.error('delete-account step failed', label, error.message)
      failures.push(label)
    }
  }

  await run('user_app_state', admin.from('user_app_state').delete().eq('user_id', uid))
  await run('member_practice_daily', admin.from('member_practice_daily').delete().eq('user_id', uid))
  await run('push_subscriptions', admin.from('push_subscriptions').delete().eq('user_id', uid))
  await run('org_email_verify_tokens', admin.from('org_email_verify_tokens').delete().eq('user_id', uid))
  await run('app_error_logs', admin.from('app_error_logs').update({ user_id: null }).eq('user_id', uid))
  await run('profiles', admin.from('profiles').delete().eq('id', uid))
  await run(
    'onboarding_leads',
    admin.from('onboarding_leads').delete().or(`user_id.eq.${uid},converted_user_id.eq.${uid}`)
  )
  if (phone) {
    await run('member_otp_challenges', admin.from('member_otp_challenges').delete().eq('phone', phone))
    await run('support_pin_resets', admin.from('support_pin_resets').delete().eq('mobile', phone))
  }
  if ((claims ?? []).length) {
    await run('welcome_kit_claims', admin.from('welcome_kit_claims').update(scrubbedClaimFields()).eq('user_id', uid))
  }
  await run('member_accounts', admin.from('member_accounts').delete().eq('user_id', uid))
  if (failures.length) {
    return json({ error: 'Could not delete everything. Nothing was lost; try again.', failed: failures }, 500)
  }

  const token = authHeader.replace(/^Bearer\s+/i, '')
  await admin.auth.admin.signOut(token, 'global').catch(() => undefined)

  const action = authAction(retained)
  if (action === 'delete') {
    const { error } = await admin.auth.admin.deleteUser(uid)
    if (error) {
      console.error('delete-account deleteUser failed', error.message)
      return json({ error: 'Could not close your login. Try again.' }, 500)
    }
  } else {
    const { error } = await admin.auth.admin.updateUserById(uid, {
      email: anonymizedEmail(uid),
      password: crypto.randomUUID() + crypto.randomUUID(),
      email_confirm: true,
      ban_duration: '876000h',
      user_metadata: { deleted: true, name: ANON_NAME },
    })
    if (error) {
      console.error('delete-account anonymize failed', error.message)
      return json({ error: 'Could not close your login. Try again.' }, 500)
    }
  }
  return json({
    ok: true,
    loginRemoved: action === 'delete',
    keptForLaw: { payments, claims: retained.claims, subscriptions },
  })
})
