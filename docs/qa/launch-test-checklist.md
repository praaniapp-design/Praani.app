# Launch test checklist — onboarding → payment → Supabase

Use this before every production release. Tick each box only after you verify it in a real browser (or device) **and** in the Supabase dashboard.

Deploy prerequisites (once per release):

- [ ] Apply migration `20260918100000_welcome_kit_and_error_logs.sql`
- [ ] Deploy edge functions: `log-client-error`, `submit-welcome-kit-claim`, `capture-onboarding-lead`, `member-auth`, `create-razorpay-order`, `verify-razorpay-payment`, `razorpay-webhook`, `get-payment-receipt`, `verify-org-email`
- [ ] Confirm Razorpay webhook URL points at `razorpay-webhook` and secret matches env
- [ ] Confirm MSG91 **claim email** widget ID/token are set and distinct from mobile OTP widget
- [ ] Run phased go-live command: [go-live-test-command.md](./go-live-test-command.md)

---

## Onboarding

- [ ] Fresh open → splash → goal → name + mobile → OTP sent
- [ ] Name typed, mobile blank → enters studio; Home greeting shows the name
- [ ] Name + mobile typed, skip OTP → row in `onboarding_leads` with `full_name` + `mobile`, `phone_verified_at` null
- [ ] Full OTP → `isPhoneVerified` true on device; lead `phone_verified_at` set (via verify-otp-token)
- [ ] Already a member? Sign in → opens OTP / silent sign-in without stuck home flash

## Paywall / content gate

- [ ] Tap locked content as unverified user → `OtpVerify` (`payment-gate`) then KitJoin
- [ ] Tap locked content as verified non-Pro → KitJoin plan selection
- [ ] Mobile verify nudge strip shows for unverified guests; dismiss hides it

## Payment

- [ ] Corporate plan → details form → Razorpay checkout → payment captured
- [ ] `kit_payments` row `status = captured` in Supabase
- [ ] `isPro = true` immediately after return
- [ ] Receipt downloads as PDF
- [ ] Public Access plan charges ₹3,999 path; Corporate ₹1,999 (or env override if set)

## Welcome Kit

- [ ] Post-pay → fill billing → Welcome Kit claim form for corporate
- [ ] Org email → Send OTP (no auto-send) → Verify click (no auto-verify on 4 digits)
- [ ] Success **Back to Home** lands on Home (`/`), does not snap back to `/membership/headphones`
- [ ] Non-Pro on claim URL → pay-first gate; Back → Home
- [ ] Already claimed → status + Back to Home
- [ ] `welcome_kit_claims` row inserted (not `headphone_claims`)
- [ ] Re-open app → claim status shows on Profile / member hub

## Sign-out / sign-in

- [ ] Sign out → `isPhoneVerified` cleared; OTP required to sign back in
- [ ] Sign in with same mobile → `isPro` restored automatically from `kit_payments`

## Error logging (solo-maintainer safety net)

- [ ] Force a known UI crash in a session screen → row appears in `app_error_logs` with `error_type = crash`
- [ ] Failed OTP / API path reports `otp` or `api` when exercised

## How to use `app_error_logs` with Cursor

```sql
select created_at, error_type, message, context, install_id, app_version
from public.app_error_logs
order by created_at desc
limit 50;
```

Paste the rows into Cursor and ask: “Diagnose and fix these production errors.”

---

## Intentionally left (do not delete without a second review)

- Stripe edge functions (`create-checkout-session`, `create-portal-session`, `stripe-webhook`) — unused by app UI today; Razorpay is live path. Keep until Stripe is formally retired.
- `useBreatheSettings` — still used by BreathingExercise; keep.
