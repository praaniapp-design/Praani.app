# Razorpay + Supabase go-live checklist

Run after Razorpay KYC is approved and you have keys ready.

## 1. Supabase

```bash
# Apply migrations (Supabase SQL editor or CLI)
# - supabase/migrations/20260813150000_kit_payments_claims_push.sql
# - supabase/migrations/20260813180000_membership_accounts.sql
```

Deploy edge functions:

```bash
supabase functions deploy member-auth
supabase functions deploy create-razorpay-order
supabase functions deploy verify-razorpay-payment
supabase functions deploy razorpay-webhook
supabase functions deploy submit-welcome-kit-claim
supabase functions deploy update-welcome-kit-claim
supabase functions deploy get-payment-receipt
```

Set secrets:

| Secret | Source |
|--------|--------|
| `RAZORPAY_KEY_ID` | Razorpay dashboard |
| `RAZORPAY_KEY_SECRET` | Razorpay dashboard |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook setup |
| `RECEIPT_MERCHANT_NAME` | Your business name on receipts |
| `RECEIPT_MERCHANT_ADDRESS` | Address line on receipts |

## 2. Razorpay dashboard

1. Webhook URL: `https://<project>.supabase.co/functions/v1/razorpay-webhook`
2. Event: `payment.captured`
3. Enable payment receipt emails (optional)

## 3. Host env (Cloudflare Pages / Netlify)

**Wave 1 (preview):**

```
EXPO_PUBLIC_BILLING_DISABLED=true
EXPO_PUBLIC_SITE_URL=https://praani.app
```

**Wave 2 (billing live):**

```
EXPO_PUBLIC_BILLING_DISABLED=false
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
EXPO_PUBLIC_RAZORPAY_KEY_ID=rzp_live_...
```

Redeploy after changing env vars.

## 4. Test mode E2E

1. Use Razorpay **test** keys in Supabase secrets + client `EXPO_PUBLIC_RAZORPAY_KEY_ID`
2. Profile → Unlock membership → pay with test card/UPI
3. Verify `kit_payments.status = captured`
4. Download receipt from success screen + Profile
5. Submit headphone claim

## 5. Live flip

1. Swap to **live** Razorpay keys
2. One real ₹2000 payment; verify unlock + receipt
3. Re-run [media-stop-matrix.md](qa/media-stop-matrix.md) with paywall on
