/**
 * Authenticated user → Stripe Checkout (subscription).
 * Body: { priceId?: string } — must match STRIPE_PRICE_ID unless omitted (server default).
 * Secrets: STRIPE_SECRET_KEY, SUPABASE_URL, SUPABASE_ANON_KEY
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import Stripe from 'npm:stripe@14.14.0'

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
  const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY') ?? ''
  const defaultPrice = Deno.env.get('STRIPE_PRICE_ID') ?? ''
  const siteUrl = Deno.env.get('BILLING_SITE_URL') ?? 'http://localhost:8081'

  if (!stripeSecret || !defaultPrice) {
    return new Response(JSON.stringify({ error: 'Missing STRIPE_SECRET_KEY or STRIPE_PRICE_ID' }), {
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

  let requestedPrice = defaultPrice
  try {
    const json = await req.json().catch(() => ({}))
    if (json?.priceId && typeof json.priceId === 'string') {
      if (json.priceId !== defaultPrice) {
        return new Response(JSON.stringify({ error: 'Invalid price' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      requestedPrice = json.priceId
    }
  } catch {
    /* use default */
  }

  const stripe = new Stripe(stripeSecret, {
    apiVersion: '2023-10-16',
    httpClient: Stripe.createFetchHttpClient(),
  })

  const successUrl = `${siteUrl.replace(/\/$/, '')}/?checkout=success`
  const cancelUrl = `${siteUrl.replace(/\/$/, '')}/?checkout=cancel`

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price: requestedPrice, quantity: 1 }],
    success_url: successUrl,
    cancel_url: cancelUrl,
    client_reference_id: user.id,
    metadata: {
      supabase_user_id: user.id,
    },
    subscription_data: {
      metadata: {
        supabase_user_id: user.id,
      },
    },
  })

  return new Response(JSON.stringify({ url: session.url }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
