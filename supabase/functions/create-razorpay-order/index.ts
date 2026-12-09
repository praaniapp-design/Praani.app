/**
 * Create Razorpay order for yearly membership.
 * Live prices: ₹1,999 corporate (199900 paise) / ₹3,999 public (399900 paise). See docs/TEST-PRICES.md.
 * The client sends plan = annual_corporate | annual_full. Amount, discount,
 * member_type, and period_end in the body are ignored.
 * MEMBERSHIP_CHECKOUT_PAISE applies only when MEMBERSHIP_CHECKOUT_PAISE_ALLOW=true.
 * Secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'
import { authEmailOf, ensureGoogleMember, isGoogleAuthUser } from '../_shared/googleMember.ts'
import { applyCheckoutPaiseOverride, priceForPlan } from '../_shared/pricing.ts'
import { TEST_PLAN_ENABLED, TEST_PLAN_ID, TEST_PLAN_PAISE } from '../_shared/capture.ts'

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
  const body = await req.json().catch(() => ({}))
  const installIdEarly =
    typeof body?.installId === 'string' ? body.installId.slice(0, 64) : undefined

  let { data: member } = await admin
    .from('member_accounts')
    .select('username, auth_email')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!member && isGoogleAuthUser(user)) {
    const linked = await ensureGoogleMember(admin, user, installIdEarly ?? null)
    if (!linked.ok) return json({ error: linked.error }, linked.status)
    member = { username: linked.username, auth_email: linked.authEmail }
  }
  if (!member) {
    return json({ error: 'Sign in before paying.' }, 403)
  }
  const payerEmail = String(member.auth_email ?? '').trim() || authEmailOf(user) || null

  // Client amount, memberType, discount, and period end are intentionally ignored.
  // priceForPlan is the only price authority.
  const requestedPlan = typeof body?.plan === 'string' ? body.plan : ''
  // TEMPORARY ₹2 test plan (see TEST_PLAN_* in _shared/capture.ts). Amount is fixed here.
  const isTestPlan = TEST_PLAN_ENABLED && requestedPlan === TEST_PLAN_ID
  const priced = isTestPlan
    ? { plan: TEST_PLAN_ID, amountPaise: TEST_PLAN_PAISE, memberType: 'other' }
    : priceForPlan(requestedPlan)
  if (!priced) {
    return json({ error: 'Choose Corporate or Public membership.' }, 400)
  }

  const nowIso = new Date().toISOString()
  const { data: active } = await admin
    .from('kit_payments')
    .select('id, period_end')
    .eq('user_id', user.id)
    .eq('status', 'captured')
    .gt('period_end', nowIso)
    .limit(1)
    .maybeSingle()
  if (active) {
    return json({ error: 'Membership is already active on this account.' }, 409)
  }

  const allowPriceOverride = Deno.env.get('MEMBERSHIP_CHECKOUT_PAISE_ALLOW') === 'true'
  const amountPaise = isTestPlan
    ? TEST_PLAN_PAISE
    : applyCheckoutPaiseOverride(
        priced.amountPaise,
        allowPriceOverride ? Deno.env.get('MEMBERSHIP_CHECKOUT_PAISE') : null
      )
  if (amountPaise < 100) {
    return json({ error: 'Amount must be at least 100 paise' }, 400)
  }
  if (amountPaise !== priced.amountPaise) {
    console.warn('create-razorpay-order: MEMBERSHIP_CHECKOUT_PAISE override active', {
      catalogPaise: priced.amountPaise,
      chargedPaise: amountPaise,
      plan: priced.plan,
    })
  }
  const installId = installIdEarly
  const idempotencyKey =
    typeof body?.idempotencyKey === 'string' ? body.idempotencyKey.trim().slice(0, 80) : ''

  const { data: openRows } = await admin
    .from('kit_payments')
    .select('id, razorpay_order_id, amount_paise, plan, idempotency_key')
    .eq('user_id', user.id)
    .eq('status', 'created')

  const reusable = (openRows ?? []).find(
    (row) => row.plan === priced.plan && row.amount_paise === amountPaise
  )
  if (reusable?.razorpay_order_id) {
    return json({
      orderId: reusable.razorpay_order_id,
      amount: reusable.amount_paise,
      currency: 'INR',
      keyId,
      plan: priced.plan,
      reused: true,
    })
  }

  if (openRows?.length) {
    await admin
      .from('kit_payments')
      .update({ status: 'cancelled', updated_at: nowIso })
      .eq('user_id', user.id)
      .eq('status', 'created')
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
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes: {
        product: isTestPlan ? 'membership_test_2inr' : 'yearly_membership',
        plan: priced.plan,
        user_id: user.id,
        username: member.username,
        email: payerEmail ?? '',
        member_type: priced.memberType,
        checkout_override: amountPaise !== priced.amountPaise ? '1' : '0',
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
    amount_paise: amountPaise,
    base_amount_paise: amountPaise,
    gst_amount_paise: 0,
    currency: 'INR',
    status: 'created',
    plan: priced.plan,
    idempotency_key: idempotencyKey || null,
    payer_email: payerEmail,
  })

  if (insertErr) {
    // Another tab won the one-open-checkout unique index. Return that order.
    const { data: raced } = await admin
      .from('kit_payments')
      .select('razorpay_order_id, amount_paise, plan')
      .eq('user_id', user.id)
      .eq('status', 'created')
      .limit(1)
      .maybeSingle()
    if (raced?.razorpay_order_id) {
      return json({
        orderId: raced.razorpay_order_id,
        amount: raced.amount_paise,
        currency: 'INR',
        keyId,
        plan: raced.plan,
        reused: true,
      })
    }
    console.error('create-razorpay-order: insert failed', insertErr.message, rzJson.id)
    return json({ error: 'Could not start checkout. Try again.' }, 500)
  }

  return json({
    orderId: rzJson.id,
    amount: amountPaise,
    currency: 'INR',
    keyId,
    plan: priced.plan,
  })
})
