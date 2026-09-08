/**
 * Razorpay webhook — marks kit_payments captured on payment.captured.
 * Header: X-Razorpay-Signature. Secret: RAZORPAY_WEBHOOK_SECRET
 *
 * Only rows still in status 'created' are captured. Cancelled/superseded
 * open orders must not be revived by a stale Razorpay checkout completing.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { captureCreatedOrder, membershipPeriodEnd } from '../_shared/capture.ts'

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
      const admin = createClient(supabaseUrl, serviceKey)
      // Guard lives in _shared/capture.ts — cancelled orders stay cancelled.
      await captureCreatedOrder(admin, {
        orderId,
        paymentId,
        periodEnd: membershipPeriodEnd(now),
        now,
        requireNullPeriodEnd: true,
      })
    }
  }

  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
