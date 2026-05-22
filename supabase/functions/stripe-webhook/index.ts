/**
 * Stripe webhook: verify signature, upsert stripe_subscriptions for Medito-style entitlements.
 * Secrets: STRIPE_WEBHOOK_SECRET, STRIPE_SECRET_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import Stripe from 'npm:stripe@14.14.0'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
})

const admin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
)

async function upsertFromSubscription(sub: Stripe.Subscription, userId: string) {
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id ?? null
  const periodEnd = sub.current_period_end
    ? new Date(sub.current_period_end * 1000).toISOString()
    : null

  const { error } = await admin.from('stripe_subscriptions').upsert(
    {
      user_id: userId,
      stripe_subscription_id: sub.id,
      stripe_customer_id: customerId,
      status: sub.status,
      current_period_end: periodEnd,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'stripe_subscription_id' }
  )
  if (error) console.error('upsert subscription', error)
}

Deno.serve(async (req) => {
  const sig = req.headers.get('stripe-signature')
  const whSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
  if (!sig || !whSecret) {
    return new Response('Missing stripe webhook configuration', { status: 500 })
  }

  const body = await req.text()
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, whSecret)
  } catch (e) {
    console.error('stripe signature', e)
    return new Response('Invalid signature', { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.supabase_user_id ?? session.client_reference_id
        const subId = session.subscription
        if (!userId || typeof subId !== 'string') {
          console.warn('checkout.session.completed missing user or subscription')
          break
        }
        const sub = await stripe.subscriptions.retrieve(subId)
        await upsertFromSubscription(sub, userId)
        break
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.created': {
        const sub = event.data.object as Stripe.Subscription
        const userId = sub.metadata?.supabase_user_id
        if (!userId) {
          console.warn('subscription event missing supabase_user_id metadata')
          break
        }
        await upsertFromSubscription(sub, userId)
        break
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription
        const userId = sub.metadata?.supabase_user_id
        if (!userId) break
        await admin
          .from('stripe_subscriptions')
          .update({
            status: 'canceled',
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', sub.id)
        break
      }
      default:
        break
    }
  } catch (e) {
    console.error('webhook handler', e)
    return new Response('Handler error', { status: 500 })
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
