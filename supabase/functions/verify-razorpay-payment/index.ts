/**
 * Verify Razorpay payment signature and mark kit_payments captured.
 * Idempotent: replaying a successful verify returns the existing capture
 * without extending period_end.
 * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 *
 * Duplicate capture: if the member already has an active membership from a
 * different order, we still record this payment (money was taken) but do not
 * extend period_end, and flag it for ops refund.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { corsHeaders, json } from '../_shared/cors.ts'
import { applyPaidMemberType, captureCreatedOrder, planCapture } from '../_shared/capture.ts'
import { authEmailOf, ensureGoogleMember, isGoogleAuthUser } from '../_shared/googleMember.ts'
import { alertDuplicatePayment } from '../_shared/opsDuplicateAlert.ts'

function signaturesMatch(expected: string, actual: string): boolean {
  const a = Buffer.from(expected)
  const b = Buffer.from(actual)
  if (a.length !== b.length) {
    return false
  }
  return timingSafeEqual(a, b)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const supabaseAnon = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? ''

  if (!keySecret) {
    console.error('verify-razorpay-payment: RAZORPAY_KEY_SECRET missing')
    return json({ error: 'Payments are temporarily unavailable. Try again shortly.' }, 503)
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return json({ error: 'Unauthorized' }, 401)
  }

  const supabase = createClient(supabaseUrl, supabaseAnon, {
    global: { headers: { Authorization: authHeader } },
  })
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser()
  if (userErr || !user) {
    return json({ error: 'Unauthorized' }, 401)
  }

  const body = await req.json().catch(() => ({}))
  const orderId = String(body?.razorpay_order_id ?? '')
  const paymentId = String(body?.razorpay_payment_id ?? '')
  const signature = String(body?.razorpay_signature ?? '')
  if (!orderId || !paymentId || !signature) {
    return json({ error: 'Missing payment fields' }, 400)
  }

  const expected = createHmac('sha256', keySecret).update(`${orderId}|${paymentId}`).digest('hex')
  if (!signaturesMatch(expected, signature)) {
    return json(
      { error: 'Payment could not be verified. If money was debited, contact support@praani.app.' },
      400
    )
  }

  const admin = createClient(supabaseUrl, serviceKey)

  // Idempotent path: already captured → return existing row, do not extend period_end.
  const { data: existing } = await admin
    .from('kit_payments')
    .select('id, status, period_end, plan')
    .eq('razorpay_order_id', orderId)
    .eq('user_id', user.id)
    .maybeSingle()

  // Cheap decisions first, so a replay costs no extra query.
  const now = new Date()
  const nowIso = now.toISOString()
  const pre = planCapture({
    existing,
    activeOther: null,
    now,
    membershipPlan: existing?.plan,
  })

  if (pre.kind === 'not_found') {
    return json({ error: 'Payment row not found' }, 404)
  }
  if (pre.kind === 'replayed') {
    return json({ ok: true, paymentId: existing.id, status: existing.status, replayed: true })
  }
  if (pre.kind === 'processing') {
    return json(
      {
        error:
          'This payment is still processing. Wait a minute and refresh Profile, or contact support with your payment ID.',
      },
      409
    )
  }

  /** Another request captured this order concurrently — treat as a replay. */
  const readRaced = async () => {
    const { data: raced } = await admin
      .from('kit_payments')
      .select('id, status, period_end')
      .eq('razorpay_order_id', orderId)
      .eq('user_id', user.id)
      .eq('status', 'captured')
      .maybeSingle()
    return raced
  }

  // Duplicate-order race: member already has an active membership from another
  // payment. Money was taken — record the capture but do not extend entitlement.
  const { data: activeOther } = await admin
    .from('kit_payments')
    .select('id, period_end')
    .eq('user_id', user.id)
    .eq('status', 'captured')
    .neq('razorpay_order_id', orderId)
    .gt('period_end', nowIso)
    .limit(1)
    .maybeSingle()

  const plan = planCapture({
    existing,
    activeOther: activeOther ?? null,
    now,
    membershipPlan: existing?.plan,
  })
  if (plan.kind !== 'capture' && plan.kind !== 'duplicate') {
    // Unreachable: status was 'created' above.
    return json({ error: 'Could not complete payment verification. Try again.' }, 409)
  }

  const { data, error } = await captureCreatedOrder(admin, {
    orderId,
    paymentId,
    periodEnd: plan.periodEnd,
    now,
    userId: user.id,
    markDuplicate: plan.kind === 'duplicate',
  })

  if (plan.kind === 'duplicate') {
    console.error('verify-razorpay-payment: duplicate capture — refund needed', {
      userId: user.id,
      orderId,
      paymentId,
      existingActive: activeOther?.id,
      recorded: data?.id,
      error: error?.message,
    })
    await alertDuplicatePayment({ userId: user.id, orderId, paymentId })

    if (data) {
      return json({
        ok: true,
        paymentId: data.id,
        status: data.status,
        duplicate: true,
        refundSuggested: true,
      })
    }
    const raced = await readRaced()
    if (raced) {
      return json({ ok: true, paymentId: raced.id, status: raced.status, replayed: true })
    }
    return json({ error: 'Could not record payment. Contact support@praani.app.' }, 500)
  }

  if (error || !data) {
    const raced = await readRaced()
    if (raced) {
      return json({ ok: true, paymentId: raced.id, status: raced.status, replayed: true })
    }
    console.error('verify-razorpay-payment: capture failed', error?.message)
    return json({ error: 'Could not complete payment verification. Try again.' }, 404)
  }

  if (isGoogleAuthUser(user)) {
    const linked = await ensureGoogleMember(admin, user, null)
    if (!linked.ok) {
      console.error('verify-razorpay-payment: google member link failed', linked.error)
    }
  }
  const payerEmail = authEmailOf(user)
  if (payerEmail) {
    await admin
      .from('kit_payments')
      .update({ payer_email: payerEmail, updated_at: nowIso })
      .eq('user_id', user.id)
      .eq('razorpay_order_id', orderId)
  }
  await applyPaidMemberType(admin, user.id, existing?.plan, now)
  return json({ ok: true, paymentId: data.id, status: data.status })
})
