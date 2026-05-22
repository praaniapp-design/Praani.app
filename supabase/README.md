# Supabase + Stripe billing

## 1. Database

From the repo root (with [Supabase CLI](https://supabase.com/docs/guides/cli) linked to your project):

```bash
supabase db push
```

Or run the SQL in `supabase/migrations/20250520120000_billing.sql` in the Supabase SQL editor.

In **Authentication → Providers**, enable **Anonymous sign-ins**.

## 2. Edge Functions secrets

Set these in the Supabase dashboard (Project Settings → Edge Functions → Secrets) or via CLI:

| Secret | Purpose |
|--------|---------|
| `STRIPE_SECRET_KEY` | Stripe API |
| `STRIPE_WEBHOOK_SECRET` | Signing secret from Stripe webhook endpoint |
| `STRIPE_PRICE_ID` | Default subscription price id (must match `EXPO_PUBLIC_STRIPE_PRICE_ID` in the app) |
| `BILLING_SITE_URL` | Your deployed PWA origin (e.g. `https://app.example.com`) for Checkout return URLs |
| `SUPABASE_URL` | Usually auto-injected |
| `SUPABASE_ANON_KEY` | For JWT verification in checkout/portal |
| `SUPABASE_SERVICE_ROLE_KEY` | **Webhook only** — never ship to the client |

Deploy functions:

```bash
supabase functions deploy stripe-webhook --no-verify-jwt
supabase functions deploy create-checkout-session
supabase functions deploy create-portal-session
```

`stripe-webhook` must allow unsigned Stripe requests (`--no-verify-jwt`); it verifies the `Stripe-Signature` header itself.

Point Stripe **Developers → Webhooks** to:

`https://<project-ref>.supabase.co/functions/v1/stripe-webhook`

Subscribe to at least: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`.

## 3. App env

Copy [.env.example](.env.example) and set `EXPO_PUBLIC_SUPABASE_*`, `EXPO_PUBLIC_STRIPE_PRICE_ID`, free-tier id lists, and `EXPO_PUBLIC_SITE_URL` to match `BILLING_SITE_URL`.

When `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are **empty**, the app does **not** enforce the paywall (everything unlocked).

## 4. Stripe Customer Portal

In Stripe Dashboard → **Billing → Customer portal**, enable the portal so `create-portal-session` can return a URL for subscribers.
