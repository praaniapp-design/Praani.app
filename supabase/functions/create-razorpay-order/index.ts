/**
 * Create Razorpay order for yearly membership.
 * ₹4000 full / ₹2000 corporate.
 * Price is always derived from the server-side member_accounts.member_type —
 * never from the request body.
 * Secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'
import { planFromMemberType } from '../_shared/pricing.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const supabaseAnon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const keyId = Deno.env.get('RAZORPAY_KEY_ID') ?? ''
  const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? ''

  if (!keyId || !keySecret) {
    console.error('create-razorpay-order: Razorpay keys missing')
    return json({ error: 'Payments are temporarily unavailable. Try again shortly.' }, 503)
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return json({ error: 'Unauthorized' }, 401)

  const supabase = createClient(supabaseUrl, supabaseAnon, {
    global: { headers: { Authorization: authHeader } },
  })
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser()
  if (userErr || !user) return json({ error: 'Unauthorized' }, 401)

  const admin = createClient(supabaseUrl, serviceKey)
  const { data: member } = await admin
    .from('member_accounts')
    .select('username, member_type, organization_name')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!member) {
    return json({ error: 'Sign in with your mobile number before paying.' }, 403)
  }

  const { data: active } = await admin
    .from('kit_payments')
    .select('id, period_end')
    .eq('user_id', user.id)
    .eq('status', 'captured')
    .or(`period_end.gt.${new Date().toISOString()},period_end.is.null`)
    .limit(1)
    .maybeSingle()
  if (active) {
    return json({ error: 'Membership is already active on this account.' }, 409)
  }

  // Cancel any leftover open orders so the user cannot pay twice.
  await admin
    .from('kit_payments')
    .update({ status: 'cancelled', updated_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .eq('status', 'created')

  let installId: string | undefined
  try {
    const body = await req.json().catch(() => ({}))
    if (typeof body?.installId === 'string') installId = body.installId
    // body.memberType is intentionally ignored — price comes from DB only.
  } catch {
    /* ignore */
  }

  const priced = planFromMemberType(member.member_type)
  if (priced.amountPaise < 100) {
    return json({ error: 'Amount must be at least 100 paise' }, 400)
  }
  const receipt = `mem_${user.id.slice(0, 8)}_${Date.now()}`
  const auth = btoa(`${keyId}:${keySecret}`)
  const rzRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: priced.amountPaise,
      currency: 'INR',
      receipt,
      notes: {
        product: 'yearly_membership',
        plan: priced.plan,
        user_id: user.id,
        username: member.username,
        member_type: priced.memberType,
      },
    }),
  })

  const rzJson = await rzRes.json()
  if (!rzRes.ok) {
    console.error('create-razorpay-order: Razorpay API failed', rzRes.status, rzJson)
    if (rzRes.status === 401) {
      return json(
        { error: 'Payment could not be started. Try again or contact support@praani.app.' },
        503
      )
    }
    return json({ error: 'Could not start checkout. Try again.' }, 502)
  }

  // Persist the order row before the client opens Razorpay so verify + webhook
  // always have a `created` row to capture (never invent entitlement later).
  const { error: insertErr } = await admin.from('kit_payments').insert({
    user_id: user.id,
    install_id: installId ?? null,
    razorpay_order_id: rzJson.id,
    amount_paise: priced.amountPaise,
    base_amount_paise: priced.amountPaise,
    gst_amount_paise: 0,
    currency: 'INR',
    status: 'created',
    plan: priced.plan,
  })

  if (insertErr) {
    console.error('create-razorpay-order: insert failed', insertErr.message, rzJson.id)
    return json({ error: 'Could not start checkout. Try again.' }, 500)
  }

  return json({
    orderId: rzJson.id,
    amount: priced.amountPaise,
    currency: 'INR',
    keyId,
    plan: priced.plan,
  })
})
