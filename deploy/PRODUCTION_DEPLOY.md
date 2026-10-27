# Praani PWA — Production Deploy Checklist

Follow every step in order before going live. All commands run from the repo root unless noted.

---

## Pre-flight (run once per release)

```sh
npm run typecheck          # must exit 0
npm test -- --watchAll=false   # must show 0 failed suites
node scripts/check-copy-strings.js   # must print "Copy lint OK"
node scripts/check-theme-colors.js   # must print "Theme guard passed"
```

---

## Step 1 — Apply database migration

> Required before deploying Edge Functions. New columns
> (`pin_failed_attempts`, `pin_locked_until`) and the dropped RLS policy
> must exist before the functions try to use them.

```sh
# Link to your production project (first time only)
supabase link --project-ref <YOUR_PROJECT_REF>

# Push the Wave-0 migration (idempotent — safe to re-run)
supabase db push
```

**Verify in the Supabase dashboard:**
- Table `member_accounts` has columns `pin_failed_attempts` (int, default 0)
  and `pin_locked_until` (timestamptz, nullable)
- RLS policy `headphone_claims_insert_own` is **gone** on `headphone_claims`
- `kit_payments` check constraint includes `cancelled`

---

## Step 2 — Set Edge Function secrets

Open **Supabase Dashboard → Project Settings → Edge Functions → Secrets** and
confirm every secret below is set:

| Secret name | Notes |
|-------------|-------|
| `SUPABASE_URL` | Auto-set by Supabase |
| `SUPABASE_ANON_KEY` | Auto-set by Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Auto-set by Supabase |
| `RAZORPAY_KEY_ID` | From Razorpay dashboard → API Keys |
| `RAZORPAY_KEY_SECRET` | From Razorpay dashboard → API Keys |
| `RESEND_API_KEY` | From resend.com → API Keys |
| `PUSH_SEND_SECRET` | Generate: `openssl rand -hex 32` |
| `PUSH_VAPID_PUBLIC_KEY` | From your VAPID key pair |
| `PUSH_VAPID_PRIVATE_KEY` | From your VAPID key pair |

> **Important:** `send-web-push` now **fails closed** (503) if
> `PUSH_SEND_SECRET` is not set. Do not deploy until this secret exists.

---

## Step 3 — Deploy Edge Functions

```sh
# Deploy all hardened functions at once
supabase functions deploy create-razorpay-order
supabase functions deploy verify-razorpay-payment
supabase functions deploy member-auth
supabase functions deploy send-web-push
supabase functions deploy submit-welcome-kit-claim
supabase functions deploy update-welcome-kit-claim
supabase functions deploy get-payment-receipt

# Or deploy all in one shot:
supabase functions deploy
```

**Smoke-test each function** using the Supabase dashboard → Edge Functions →
Invoke, or with `curl`:

```sh
# member-auth check-phone (expect { ok: true, exists: false|true })
curl -X POST https://<ref>.supabase.co/functions/v1/member-auth \
  -H "Content-Type: application/json" \
  -d '{"action":"check-phone","phone":"9999999999"}'

# create-razorpay-order (expect 401 without auth — correct behaviour)
curl -X POST https://<ref>.supabase.co/functions/v1/create-razorpay-order \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

## Step 4 — Deploy the PWA

```sh
# Build
npx expo export --platform web

# The output is in dist/.
# Upload dist/ to your hosting provider (Vercel / Netlify / Cloudflare Pages).
```

### Vercel (recommended)
```sh
npx vercel --prod
```

### Netlify
```sh
npx netlify deploy --dir dist --prod
```

### Cloudflare Pages
Push to your connected GitHub branch; Pages builds automatically.

---

## Step 5 — Smoke test production

Work through these in order on a real device (mobile Chrome) and on desktop:

- [ ] App loads, service worker registers (check DevTools → Application → SW)
- [ ] Onboarding flow completes without errors
- [ ] Guest can open breathing / yoga without being charged
- [ ] Locked content shows paywall (not a crash)
- [ ] `check-phone` with a real number returns 200 first 5 times, then 429
- [ ] Full payment flow (₹4,000 test mode) completes and `isPro` flips to true
- [ ] Receipt download generates a valid PDF
- [ ] PIN unlock works on a fresh device / incognito
- [ ] 5 wrong PINs → account locks, correct PIN 15 min later unlocks
- [ ] PWA can be installed from browser prompt (iOS Add-to-Home, Android install)

---

## Step 6 — Post-deploy checks

```sh
# Verify Razorpay webhooks are live (Razorpay Dashboard → Webhooks)
# Expected events: payment.captured, payment.failed

# Monitor Supabase Edge Function logs for 5xx errors
supabase functions logs member-auth --tail
supabase functions logs create-razorpay-order --tail
supabase functions logs verify-razorpay-payment --tail
```

---

## Rollback

```sh
# Revert Edge Function to previous version (Supabase keeps last 5 deploys)
supabase functions deploy <function-name> --legacy-bundle-id <id>

# Revert DB migration (manual — no automatic rollback)
# Connect to DB and run the inverse SQL from docs/migrations/rollback-wave0.sql
```

---

## Environment variables (client)

Set these in your hosting provider's environment settings before deploying:

| Variable | Value |
|----------|-------|
| `EXPO_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |
| `EXPO_PUBLIC_RAZORPAY_KEY_ID` | Razorpay key ID (public) |
| `EXPO_PUBLIC_VAPID_PUBLIC_KEY` | VAPID public key |
| `EXPO_PUBLIC_BILLING_DISABLED` | `false` (or omit) |

> `EXPO_PUBLIC_ENABLE_MEMBERSHIP_TEST_PLAN` has been **removed**. Do not set it.

---

## Security notes

| What | Status |
|------|--------|
| ₹1 test-plan bypass | **Closed** — server derives price from DB only |
| PIN brute force | **Closed** — 5 attempts, 15-min lockout |
| PIN-less account takeover | **Closed** — blocks re-register when payment exists |
| Double payment | **Closed** — cancels open orders, idempotent verify |
| Push notification without secret | **Closed** — fails closed (503) |
| Headphone claim RLS bypass | **Closed** — direct inserts revoked |
| Phone enumeration (`check-phone`) | **Mitigated** — 5 req/IP/2-min rate limit |
| Client-only paywall | **Accepted** — server-side content checks deferred |
