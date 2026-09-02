# Razorpay Standard Checkout (Praani)

This project already uses **Razorpay Standard Web Checkout** via Supabase Edge Functions (not `/api/*` routes).

| Your spec | This codebase |
|-----------|----------------|
| `POST /api/create-order` | `POST {SUPABASE_URL}/functions/v1/create-razorpay-order` |
| `POST /api/verify-payment` | `POST {SUPABASE_URL}/functions/v1/verify-razorpay-payment` |
| Frontend checkout.js | `services/billing/kitCheckout.ts` |
| Pay button | Profile → Unlock membership → `KitJoinScreen` |

## Environment variables

**Client** (`.env` — gitignored):

```env
EXPO_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
EXPO_PUBLIC_BILLING_DISABLED=false
```

**Never put `RAZORPAY_KEY_SECRET` in client env.** Set it only on Supabase:

1. Supabase Dashboard → **Project Settings** → **Edge Functions** → **Secrets**
2. Add:
   - `RAZORPAY_KEY_ID` = your test/live key id
   - `RAZORPAY_KEY_SECRET` = your secret
   - `RAZORPAY_WEBHOOK_SECRET` = from Razorpay webhook setup (optional for test)

Or copy `supabase/.env.local.example` → `supabase/.env.local` for local `supabase functions serve`.

## Deploy edge functions

```bash
supabase login
supabase link --project-ref dmjipukyyobvtyuwxowx
./scripts/deploy-supabase-kit.sh
```

Minimum for payments: `create-razorpay-order`, `verify-razorpay-payment`, `member-auth`.

Apply migrations first (`supabase/migrations/20260813150000_*.sql`, `20260813180000_*.sql`).

## How to test

1. Restart dev server after `.env` changes: `npm run web`
2. Open app → **Profile** → **Unlock membership** (or `/membership`)
3. Fill name, mobile, organization, choose plan
4. Tap **Pay ₹2000 · unlock**
5. Razorpay test modal opens — use Razorpay [test cards/UPI](https://razorpay.com/docs/payments/payments/test-card-upi-details/)
6. On success: membership unlocks, receipt download appears
7. On cancel/failure: user sees an error alert (no payment marked captured)

## Flow

```
KitJoinScreen → registerMember()
  → create-razorpay-order (Razorpay API + kit_payments row)
  → Razorpay checkout.js modal
  → verify-razorpay-payment (HMAC-SHA256 signature check)
  → kit_payments.status = captured
```

## Security

- `KEY_SECRET` stays on Supabase Edge Functions only
- Signature mismatch returns **400** — payment is **not** marked paid
- Rotate keys if they were shared in chat or logs
