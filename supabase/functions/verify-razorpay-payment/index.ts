/**
 * Verify Razorpay payment signature and mark kit_payments captured.
 * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { createHmac } from 'node:crypto'

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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
    return new Response(JSON.stringify({ error: 'Razorpay not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const supabase = createClient(supabaseUrl, supabaseAnon, {
    global: { headers: { Authorization: authHeader } },
  })
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser()
  if (userErr || !user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const body = await req.json().catch(() => ({}))
  const orderId = String(body?.razorpay_order_id ?? '')
  const paymentId = String(body?.razorpay_payment_id ?? '')
  const signature = String(body?.razorpay_signature ?? '')
  if (!orderId || !paymentId || !signature) {
    return new Response(JSON.stringify({ error: 'Missing payment fields' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const expected = createHmac('sha256', keySecret).update(`${orderId}|${paymentId}`).digest('hex')
  if (expected !== signature) {
    return new Response(JSON.stringify({ error: 'Invalid signature' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const periodEnd = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
  const admin = createClient(supabaseUrl, serviceKey)
  const { data, error } = await admin
    .from('kit_payments')
    .update({
      status: 'captured',
      razorpay_payment_id: paymentId,
      period_end: periodEnd,
      updated_at: new Date().toISOString(),
    })
    .eq('razorpay_order_id', orderId)
    .eq('user_id', user.id)
    .select('id, status, period_end')
    .maybeSingle()

  if (error || !data) {
    return new Response(JSON.stringify({ error: error?.message ?? 'Payment row not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  return new Response(JSON.stringify({ ok: true, paymentId: data.id, status: data.status }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
