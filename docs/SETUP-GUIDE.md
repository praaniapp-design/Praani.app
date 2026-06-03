# Hey Linda — setup guide (non-technical)

You can use the app **without Stripe** right now. Everything stays unlocked.

When you are ready for paid memberships (₹399/month), follow the steps in order at the bottom.

---

## Right now (already done in code)

1. File `.env` in the project folder has `EXPO_PUBLIC_BILLING_DISABLED=true`
2. Profile shows **Preview mode** — not payment buttons
3. No paywall when you open yoga, breathe, or listen sessions

**To run the app on your computer:**

1. Open terminal in folder `heylinda-app`
2. Run: `npm install` (first time only)
3. Run: `npm run web`
4. Browser opens — complete onboarding, then use the app

**To put on Cloudflare (your live website):**

1. Push code to GitHub (if you use Git)
2. In Cloudflare Pages, connect the repo and use build command: `npm run build:web`
3. Add environment variable: `EXPO_PUBLIC_BILLING_DISABLED` = `true`
4. Deploy

---

## Step 1 — Install the app on your phone (PWA)

**Android (Chrome):**

1. Open your live site URL in Chrome
2. Menu (three dots) → **Install app** or **Add to Home screen**
3. Open from home screen icon

**iPhone (Safari):**

1. Open site in **Safari** (not Chrome)
2. Tap **Share** → **Add to Home Screen**
3. Open from home screen

**In the app:** Profile → **Install app** (if shown)

---

## Step 2 — Sound therapy audio (optional)

Sound sessions need MP3 files on the internet. Until you upload them, Sound tab may not play audio.

**Easiest path later:**

1. Create a Cloudflare R2 bucket (like a folder in the cloud)
2. Upload MP3 files from `assets/audio` or new binaural files
3. Set public URL in `.env`: `EXPO_PUBLIC_LISTEN_CDN_URL=https://your-cdn-address`

Ask a developer to run once: `node scripts/migrate-to-r2.js` (needs R2 credentials)

---

## Step 3 — Cloudflare hosting check

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. **Workers & Pages** → your Hey Linda project
3. **Settings** → **Environment variables**
4. Add: `EXPO_PUBLIC_BILLING_DISABLED` = `true`
5. **Redeploy** the latest build

---

## Step 4 — Supabase (accounts database — do before Stripe)

Only needed when you want user accounts and subscriptions later.

1. Go to [supabase.com](https://supabase.com) → create project (free tier is fine)
2. **Project Settings** → **API**
3. Copy:
   - Project URL → paste as `EXPO_PUBLIC_SUPABASE_URL` in `.env`
   - `anon` `public` key → `EXPO_PUBLIC_SUPABASE_ANON_KEY`
4. In Supabase **SQL** or dashboard, deploy the functions in folder `supabase/functions` (ask a developer once)

**Important:** Keep `EXPO_PUBLIC_BILLING_DISABLED=true` until Step 5 is done.

---

## Step 5 — Stripe (when you are ready to charge ₹399/month)

1. Create account at [stripe.com](https://stripe.com) (India supported)
2. **Products** → create subscription product **₹399/month**
3. Copy the **Price ID** (starts with `price_`) → `EXPO_PUBLIC_STRIPE_PRICE_ID`
4. Optional yearly plan ₹3,499 → `EXPO_PUBLIC_STRIPE_ANNUAL_PRICE_ID`
5. **Developers** → **API keys** → copy **Publishable key** → `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY`
6. Put **Secret key** only in Supabase (never in the app folder)
7. In Supabase, set secrets: `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `BILLING_SITE_URL`
8. Deploy Edge Functions: `create-checkout-session`, `create-portal-session`, `stripe-webhook`
9. In Stripe → **Webhooks** → point to your Supabase webhook URL
10. Change `.env` and Cloudflare: `EXPO_PUBLIC_BILLING_DISABLED=false`
11. Redeploy app

Then Profile will show **Start 7-day free trial** instead of Preview mode.

---

## Step 6 — Push notifications (optional, later)

Works on installed PWA after user allows notifications.

1. Needs extra Cloudflare / web push setup (VAPID keys)
2. Basic reminders already try to work in preview via browser notifications after 3 sessions

Skip until the app is live and stable.

---

## Quick checklist

| Step | What | Status for you now |
|------|------|-------------------|
| Run app locally | `npm run web` | Do this anytime |
| Stripe bypass | `BILLING_DISABLED=true` | Done |
| Deploy to Cloudflare | Pages + env var | When ready |
| PWA on phone | Add to home screen | After deploy |
| Sound MP3s on CDN | R2 upload | Optional |
| Supabase | User database | Before payments |
| Stripe | ₹399 subscriptions | When business ready |

---

## If something blocks you

- **Paywall appears:** Check `.env` has `EXPO_PUBLIC_BILLING_DISABLED=true`, restart `npm run web`
- **Profile shows Subscribe:** Stripe keys might be filled in — clear Stripe lines in `.env` or set billing disabled true
- **Sound won't play:** Normal until MP3s are on CDN; yoga and breathe still work

For help, share a screenshot of Profile screen and your `.env` (hide any secret keys).
