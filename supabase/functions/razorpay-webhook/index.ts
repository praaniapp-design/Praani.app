/**
 * Razorpay webhook — marks kit_payments captured on payment.captured.
 * Header: X-Razorpay-Signature. Secret: RAZORPAY_WEBHOOK_SECRET
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { createHmac } from 'node:crypto'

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
  if (expected !== sig) {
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
      const periodEnd = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
      const admin = createClient(supabaseUrl, serviceKey)
      await admin
        .from('kit_payments')
        .update({
          status: 'captured',
          razorpay_payment_id: paymentId,
          period_end: periodEnd,
          updated_at: new Date().toISOString(),
        })
        .eq('razorpay_order_id', orderId)
        .is('period_end', null)
    }
  }

  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
