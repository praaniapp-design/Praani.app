# Yearly membership (Razorpay + username/PIN)

## Price
- ₹3,999 for 12 months from the day of payment
- ₹1,999 with a work email (50% off), valid until 31 March (the financial year). Access ends on that date, not 12 months after payment.
- Work-email eligibility: any address that is not a free-mail domain (list in `services/billing/corporateEmail.ts`). Checked at checkout.
- Charged as those amounts — no extra GST line in checkout

## Account
- Username + 4–6 digit PIN
- Recovery code shown once at signup (`XXXX-XXXX-XXXX`) — only way to reset PIN
- Forgot PIN: username + recovery code → new PIN + new recovery code
- No email OTP

## Access
- Catalogs stay open to browse
- Free preview: first studio yoga course, free-tier breaths, Listen tracks marked free, first video in each guided playlist
- Everything else plays after Razorpay `payment.captured` (`kit_payments.status = captured` and `period_end` in the future)

## Funnel
1. Create username + PIN (or sign in)
2. Optional work email → ₹1,999
3. Pay Razorpay
4. Library unlocks
5. Optional: add to Home Screen, then request headphones

## Deploy
1. Apply migrations:
   - `supabase/migrations/20260813150000_kit_payments_claims_push.sql`
   - `supabase/migrations/20260813180000_membership_accounts.sql`
2. Enable anonymous auth in Supabase (browse without an account)
3. Deploy Edge Functions:
   - `member-auth`
   - `create-razorpay-order`
   - `verify-razorpay-payment`
   - `razorpay-webhook`
   - `submit-welcome-kit-claim`
   - `get-payment-receipt`
   - `save-push-subscription`
   - `send-web-push`
4. Set secrets: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RECEIPT_MERCHANT_NAME`, `RECEIPT_MERCHANT_ADDRESS`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
5. Client `.env`: `EXPO_PUBLIC_SUPABASE_*`, `EXPO_PUBLIC_RAZORPAY_KEY_ID`, then `EXPO_PUBLIC_BILLING_DISABLED=false`
6. Point Razorpay webhook to `.../functions/v1/razorpay-webhook` for `payment.captured`

## App entry
- Locked play → membership sheet → `/membership`
- Profile → Username, PIN, and yearly plan
