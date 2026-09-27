import { createClient } from 'npm:@supabase/supabase-js@2'
import { createHmac, timingSafeEqual } from 'node:crypto'
import {
  applyPaidMemberType,
  captureCreatedOrder,
  membershipPeriodEnd,
  planCapture,
} from '../_shared/capture.ts'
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
  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET') ?? ''

  if (!webhookSecret || !serviceKey) {
    return new Response('not configured', { status: 500 })
  }

  const raw = await req.text()
  const sig = req.headers.get('X-Razorpay-Signature') ?? ''
  const expected = createHmac('sha256', webhookSecret).update(raw).digest('hex')
  if (!signaturesMatch(expected, sig)) {
    return new Response('invalid signature', { status: 400 })
  }

  let event: {
    event?: string
    payload?: { payment?: { entity?: { id?: string; order_id?: string; status?: string } } }
  }
  try {
    event = JSON.parse(raw)
  } catch {
    return new Response('bad json', { status: 400 })
  }

  if (event.event === 'payment.captured') {
    const payment = event.payload?.payment?.entity
    const orderId = payment?.order_id
    const paymentId = payment?.id
    if (orderId && paymentId) {
      const now = new Date()
      const nowIso = now.toISOString()
      const admin = createClient(supabaseUrl, serviceKey)
      const { data: row } = await admin
        .from('kit_payments')
        .select('id, status, period_end, plan, user_id')
        .eq('razorpay_order_id', orderId)
        .maybeSingle()

      if (!row) {
        // Order row missing — ask Razorpay to retry so we do not silently drop money.
        console.error('razorpay-webhook: kit_payments row missing', orderId)
        return new Response(JSON.stringify({ error: 'order not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        })
      }

      if (row.status === 'captured') {
        return new Response(JSON.stringify({ ok: true, replayed: true }), {
          headers: { 'Content-Type': 'application/json' },
        })
      }

      // Align with verify-razorpay-payment: if another order already unlocked Pro,
      // record this capture but do not extend period_end (ops refund).
      let activeOther: { id: string; period_end: string | null } | null = null
      if (row.user_id) {
        const { data } = await admin
          .from('kit_payments')
          .select('id, period_end')
          .eq('user_id', row.user_id)
          .eq('status', 'captured')
          .neq('razorpay_order_id', orderId)
          .gt('period_end', nowIso)
          .limit(1)
          .maybeSingle()
        activeOther = data ?? null
      }

      const plan = planCapture({
        existing: row,
        activeOther,
        now,
        membershipPlan: row.plan,
      })

      if (plan.kind === 'processing') {
        console.error('razorpay-webhook: skip non-created', orderId, row.status)
        return new Response(JSON.stringify({ ok: true, skipped: row.status }), {
          headers: { 'Content-Type': 'application/json' },
        })
      }

      if (plan.kind !== 'capture' && plan.kind !== 'duplicate') {
        return new Response(JSON.stringify({ ok: true, skipped: plan.kind }), {
          headers: { 'Content-Type': 'application/json' },
        })
      }

      const periodEnd =
        plan.kind === 'duplicate'
          ? plan.periodEnd
          : plan.periodEnd || membershipPeriodEnd(now, row.plan)

      const { data, error } = await captureCreatedOrder(admin, {
        orderId,
        paymentId,
        periodEnd,
        now,
        requireNullPeriodEnd: true,
        markDuplicate: plan.kind === 'duplicate',
      })

      if (plan.kind === 'duplicate') {
        console.error('razorpay-webhook: duplicate capture — refund needed', {
          userId: row.user_id,
          orderId,
          paymentId,
          existingActive: activeOther?.id,
          recorded: data?.id,
          error: error?.message,
        })
        await alertDuplicatePayment({
          userId: row.user_id ?? null,
          orderId,
          paymentId,
        })
        if (data) {
          return new Response(
            JSON.stringify({ ok: true, duplicate: true, refundSuggested: true }),
            { headers: { 'Content-Type': 'application/json' } }
          )
        }
      }

      if (error || !data) {
        if (row.status !== 'created') {
          console.error('razorpay-webhook: skip non-created', orderId, row.status)
          return new Response(JSON.stringify({ ok: true, skipped: row.status }), {
            headers: { 'Content-Type': 'application/json' },
          })
        }
        console.error('razorpay-webhook: capture failed', orderId, error?.message)
        return new Response(JSON.stringify({ error: 'capture failed' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        })
      }

      if (plan.kind === 'capture' && row.user_id) {
        await applyPaidMemberType(admin, row.user_id, row.plan, now)
      }
    }
  }

  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
