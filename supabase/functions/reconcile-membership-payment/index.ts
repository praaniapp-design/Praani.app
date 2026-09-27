/**
 * When the browser never returned from Razorpay, ask Razorpay what happened
 * to this member's open `created` order and update our row to match.
 * Does not create a new charge.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'
import { applyPaidMemberType, captureCreatedOrder, planCapture } from '../_shared/capture.ts'
import { alertDuplicatePayment } from '../_shared/opsDuplicateAlert.ts'
import { decideReconcile } from '../_shared/reconcileCheckout.ts'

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
  const now = new Date()
  const nowIso = now.toISOString()

  const { data: already } = await admin
    .from('kit_payments')
    .select('id, plan, period_end')
    .eq('user_id', user.id)
    .eq('status', 'captured')
    .gt('period_end', nowIso)
    .limit(1)
    .maybeSingle()
  if (already) {
    return json({ state: 'captured', paymentId: already.id, plan: already.plan })
  }

  const { data: open } = await admin
    .from('kit_payments')
    .select('id, razorpay_order_id, amount_paise, plan, status, period_end')
    .eq('user_id', user.id)
    .eq('status', 'created')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!open?.razorpay_order_id) {
    return json({ state: 'none' })
  }

  const auth = btoa(`${keyId}:${keySecret}`)
  const rzRes = await fetch(
    `https://api.razorpay.com/v1/orders/${open.razorpay_order_id}/payments`,
    { headers: { Authorization: `Basic ${auth}` } }
  )
  if (!rzRes.ok) {
    console.error('reconcile-membership-payment: Razorpay lookup failed', rzRes.status)
    return json({ state: 'pending', orderId: open.razorpay_order_id })
  }

  const rzJson = await rzRes.json().catch(() => ({}))
  const payments = Array.isArray(rzJson?.items)
    ? rzJson.items.map((item: { id?: string; status?: string; amount?: number }) => ({
        id: String(item?.id ?? ''),
        status: String(item?.status ?? ''),
        amount: Number(item?.amount ?? 0),
      }))
    : []

  const decision = decideReconcile({
    expectedAmountPaise: open.amount_paise,
    payments,
  })

  if (decision.kind === 'pending') {
    return json({
      state: 'pending',
      orderId: open.razorpay_order_id,
      plan: open.plan,
    })
  }

  if (decision.kind === 'amount_mismatch') {
    console.error('reconcile-membership-payment: amount mismatch', {
      orderId: open.razorpay_order_id,
      paymentId: decision.paymentId,
      expected: open.amount_paise,
    })
    return json({
      state: 'pending',
      orderId: open.razorpay_order_id,
      error: 'Payment amount did not match the order. Contact support@praani.app.',
    })
  }

  if (decision.kind === 'failed') {
    await admin
      .from('kit_payments')
      .update({ status: 'failed', updated_at: nowIso })
      .eq('id', open.id)
      .eq('status', 'created')
    return json({ state: 'failed', orderId: open.razorpay_order_id })
  }

  const { data: activeOther } = await admin
    .from('kit_payments')
    .select('id, period_end')
    .eq('user_id', user.id)
    .eq('status', 'captured')
    .neq('id', open.id)
    .gt('period_end', nowIso)
    .limit(1)
    .maybeSingle()

  const plan = planCapture({
    existing: open,
    activeOther: activeOther ?? null,
    now,
    membershipPlan: open.plan,
  })
  if (plan.kind !== 'capture' && plan.kind !== 'duplicate') {
    return json({ state: 'pending', orderId: open.razorpay_order_id })
  }

  const { data, error } = await captureCreatedOrder(admin, {
    orderId: open.razorpay_order_id,
    paymentId: decision.paymentId,
    periodEnd: plan.periodEnd,
    now,
    userId: user.id,
    markDuplicate: plan.kind === 'duplicate',
  })

  if (plan.kind === 'duplicate') {
    await alertDuplicatePayment({
      userId: user.id,
      orderId: open.razorpay_order_id,
      paymentId: decision.paymentId,
    })
  }

  if (error || !data) {
    return json({ state: 'pending', orderId: open.razorpay_order_id })
  }

  if (plan.kind === 'capture') {
    await applyPaidMemberType(admin, user.id, open.plan, now)
  }

  return json({
    state: 'captured',
    paymentId: data.id,
    plan: open.plan,
    duplicate: plan.kind === 'duplicate',
  })
})
