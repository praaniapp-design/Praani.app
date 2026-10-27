# Launch checklist (prepared 2026-10-15, nothing here has been executed)

Branch: `preview/content-v2`. Live praani.app and the live Supabase project have not been touched.
Everything below is a plan. Do the steps in order, and stop at any failed check.

## 0. What is ready in the repo
- App: all journeys walked at 390px, scroll check on 33 screens, no overflow, no banned words, no off-theme colours (`shots/publish/`).
- Payment flow around Razorpay: plan, details (tap Pay shows exactly what to fix), confirming overlay, failed message with retry, success screen, receipt, claim. The Razorpay gateway itself is not wired (no keys).
- Earbuds claim: server-side checks for PIN, mobile and address; status timeline Confirmed / Packed / Shipped / Delivered from stored data; edit allowed only before packing; clear failure messages.
- Invoice: numbering by financial year (`PR/26-27/000001`), plain "Payment receipt" until the business details below are set, then an automatic "Tax invoice" with GST split; email and download; every generation recorded.

## 1. What only Bala can provide (nothing is invented)
| Item | Where it goes | Notes |
|---|---|---|
| Legal name of the business | Supabase secret `INVOICE_LEGAL_NAME` | As on GST registration |
| GSTIN | `INVOICE_GSTIN` | 15 characters, format is checked |
| Registered address | `INVOICE_ADDRESS` | Printed on the invoice |
| State name and 2-digit state code | `INVOICE_STATE_NAME`, `INVOICE_STATE_CODE` | Decides CGST+SGST vs IGST |
| SAC code | `INVOICE_SAC` | 6 digits. Ask the CA which code applies to the membership |
| GST rate | `INVOICE_GST_RATE` | For example 18. Prices stay tax-inclusive (₹1,999 and ₹3,999) |
| Razorpay live Key ID, Key Secret, Webhook secret | Supabase secrets + `EXPO_PUBLIC_RAZORPAY_KEY_ID` | Needs Razorpay KYC approved |
| MSG91 AuthKey, widget ids and tokens (mobile OTP and claim-email OTP) | Supabase secrets and Cloudflare build vars | |
| Resend API key and a verified sending domain for praani.app | `RESEND_API_KEY`, `RECEIPT_FROM_EMAIL` (default billing@praani.app), `OPS_CLAIM_EMAIL` | Add SPF and DKIM DNS records |
| Legal review of Terms, Privacy, Refund, Shipping | n/a | Pages are written; a lawyer must approve |
| Courier name and the person who marks parcels Packed / Shipped / Delivered | Supabase table `welcome_kit_claims` | See section 6 |

Until the seven `INVOICE_*` values are all set, documents say "Payment receipt" and show no tax split. They switch to "Tax invoice" by themselves once all are valid. If you are GST-registered, do not go live without them.

## 2. Environment variables
Cloudflare Pages (build time, baked into the bundle; redeploy after any change):
- `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_BILLING_DISABLED` = `true` keeps the paywall off. Set to `false` or remove it to switch billing on
- `EXPO_PUBLIC_RAZORPAY_KEY_ID`, `EXPO_PUBLIC_SITE_URL=https://praani.app`
- `EXPO_PUBLIC_MSG91_WIDGET_ID`, `EXPO_PUBLIC_MSG91_WIDGET_TOKEN`
- `EXPO_PUBLIC_LISTEN_CDN_URL` (audio bucket), `EXPO_PUBLIC_VAPID_PUBLIC_KEY` (optional push)

Supabase Edge Function secrets (Dashboard → Edge Functions → Secrets):
- Payments: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- OTP: `MSG91_AUTH_KEY`, `MSG91_WIDGET_ID`, `MSG91_CLAIM_EMAIL_WIDGET_ID`, `MSG91_REQUIRE_OTP=true`
- Email: `RESEND_API_KEY`, `RECEIPT_FROM_EMAIL`, `OPS_CLAIM_EMAIL`
- Invoice: the seven `INVOICE_*` values in section 1, and optionally `RECEIPT_MERCHANT_NAME`
- Must stay UNSET in production: `MEMBERSHIP_CHECKOUT_PAISE` and `MEMBERSHIP_CHECKOUT_PAISE_ALLOW` (they are only for ₹2 smoke tests)
- Leftover Stripe and Twilio keys are not needed

## 3. Safe publish plan (do not touch praani.app until step 3.6)
1. **Create a staging Supabase project** (free tier is fine). Apply every file in `supabase/migrations/` in name order. The two new ones are `20261015120000_claim_fulfilment_states.sql` and `20261015130000_invoice_fy_series_and_records.sql`. Both are safe to re-run and do not delete data.
2. **Deploy functions to staging**: `member-auth`, `create-razorpay-order`, `verify-razorpay-payment`, `razorpay-webhook`, `reconcile-membership-payment`, `submit-welcome-kit-claim`, `update-welcome-kit-claim`, `verify-org-email`, `get-payment-receipt`, `capture-onboarding-lead`, `log-client-error`, `save-push-subscription`, `send-web-push`. JWT settings come from `supabase/config.toml`. Use `scripts/deploy-supabase-kit.sh`.
3. **Cloudflare Pages preview**: the `preview/content-v2` branch gets its own preview URL. Set the Pages Preview-environment variables to the staging Supabase project and Razorpay **test** keys. Leave Production variables alone.
4. **Test mode run on the preview URL**: join with a corporate plan using a Razorpay test card, check that the confirmation, receipt download, receipt email and claim work, then in the staging SQL editor move the claim through `packed`, `shipped` and `delivered` and watch the status screen change. Also try a failed card and closing the payment window.
5. **Switch staging to live-mode checks** only when Razorpay KYC is approved: one real ₹1,999 payment by Bala, then refund it from the Razorpay dashboard.
6. **Production cutover** (the only step that touches praani.app), in a quiet hour:
   1. Back up the live database (Supabase → Database → Backups, or `pg_dump`).
   2. Apply the two new migrations to the live project. Existing invoice numbers stay valid; new ones use the new format.
   3. Deploy the changed functions to live: `submit-welcome-kit-claim`, `update-welcome-kit-claim`, `get-payment-receipt` (order: migrations first, then functions, then the app).
   4. Set the live secrets from section 2, including `INVOICE_*`.
   5. In Razorpay (live mode) add the webhook `https://<live-project>.supabase.co/functions/v1/razorpay-webhook` for the event `payment.captured`, using the same secret as `RAZORPAY_WEBHOOK_SECRET`.
   6. Cloudflare Pages Production: set the variables, set `EXPO_PUBLIC_BILLING_DISABLED=false`, merge the branch (or promote the deployment).
   7. Smoke test on praani.app (section 5).
7. **Rollback**: in Cloudflare Pages, "Rollback" to the previous deployment (one click, instant). To switch billing off without a rollback, set `EXPO_PUBLIC_BILLING_DISABLED=true` and redeploy. The migrations only add things, so they do not need rolling back.

## 4. Cloudflare / Supabase / Razorpay wiring, in short
- **Cloudflare Pages**: build `npm run build:web`, output `dist`, Node 20. `dist/_headers` sets no-cache on `index.html`, `manifest.json`, `sw.js`. `dist/_redirects` sends every path to the app shell.
- **Supabase**: auth is phone OTP through MSG91; all writes to payments, claims and invoices go through edge functions with the service role. Members can only read their own rows. Run `npx supabase db lint` if the CLI is available.
- **Razorpay**: create-order and verify run in Supabase functions with the key secret, so the secret never reaches the browser. The webhook is the safety net when the browser closes before verifying.
- **Pricing is enforced on the server** (`_shared/pricing.ts`): ₹3,999 standard and ₹1,999 corporate. The client cannot change the amount.

## 5. Smoke test after cutover (10 minutes)
1. Open praani.app in a private window: welcome, first reset plays, no payment prompt.
2. Membership shows ₹1,999 with ₹3,999 struck through, free earbuds with no price.
3. A real ₹1,999 payment ends on the success screen. The receipt downloads and reads "Tax invoice" (or "Payment receipt" if invoice details are not set), amount ₹1,999.00, number like `PR/26-27/000001`.
4. "Email me the receipt" arrives within a minute.
5. The claim form rejects a bad PIN or mobile and accepts good ones. The status screen shows Confirmed. Edit works. After marking the row `packed` in SQL, Edit disappears.
6. Install to the home screen, switch to airplane mode, reopen: the app shell loads.
7. Refund the test payment in Razorpay.

## 6. Day-to-day fulfilment (until there is an admin screen)
In the Supabase SQL editor:
```sql
-- find new claims
select id, full_name, mobile, branch_address, created_at from welcome_kit_claims where status = 'pending';
-- mark progress (timestamps fill in automatically)
update welcome_kit_claims set status = 'packed' where id = '...';
update welcome_kit_claims set status = 'shipped', courier = '...', tracking_ref = '...' where id = '...';
update welcome_kit_claims set status = 'delivered' where id = '...';
```

## 7. Known gaps (be honest with the board)
- The gateway is not live and no real payment has ever been run end to end.
- Corporate plan ends on 31 March whatever the purchase date, so a March buyer gets a short term for ₹1,999. Decide whether late-year buyers need a different price or a roll-over.
- The in-app receipt download is already a real PDF (built in the browser by services/billing/receiptPdf.ts). Only the emailed copy is still an HTML attachment; a PDF attachment needs the same builder run inside get-payment-receipt.
- CSP: built by `scripts/write-csp-headers.js` at build time (see docs/SECURITY-HEADERS-AND-DELETE-ACCOUNT.md). Verified locally with Razorpay checkout and the OTP script; watch the first live day.
- Small secondary text is 12 to 13px on a few screens (contrast passes, size is on the small side).
- Review by a yoga teacher, a psychologist and a lawyer; native phone testing; 107 voice clips still rendering.
