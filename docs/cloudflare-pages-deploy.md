# Cloudflare Pages deploy (web PWA)

Replaces Netlify for the Praani web app. Listen **audio** lives on **Cloudflare R2** (`EXPO_PUBLIC_LISTEN_CDN_URL`), not in the Pages build.

## Pages project

| Setting | Value |
|---------|--------|
| **Build command** | `npm run build:web` |
| **Build output directory** | `dist` |
| **Node version** | 20+ |

## Environment variables (Pages → Settings → Environment variables)

These are **required at build time** (Expo bakes `EXPO_PUBLIC_*` into the JS bundle). After changing them, trigger a new deployment.

| Variable | Required | Purpose |
|----------|----------|---------|
| `EXPO_PUBLIC_SUPABASE_URL` | **Yes** (for membership / Razorpay) | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | **Yes** (for membership / Razorpay) | Supabase anon / publishable key |
| `EXPO_PUBLIC_BILLING_DISABLED` | No | Must be `false` or unset for checkout |
| `EXPO_PUBLIC_RAZORPAY_KEY_ID` | Recommended | Public Razorpay key id (secret stays on Edge Functions) |
| `EXPO_PUBLIC_SITE_URL` | Recommended | Canonical site URL (`https://praani.app`) |
| `EXPO_PUBLIC_MSG91_WIDGET_ID` | **Yes** (for SMS OTP) | MSG91 widget id (`SecureOTPWidgetN7WJ`) |
| `EXPO_PUBLIC_MSG91_WIDGET_TOKEN` | **Yes** (for SMS OTP) | MSG91 widget **tokenAuth** (not AuthKey) |
| `EXPO_PUBLIC_LISTEN_CDN_URL` | For Listen audio | R2 public CDN URL |
| `LISTEN_APP_KEY` | Extended library | Tier 2 Listen |
| `LISTEN_CONTENT_BASE_URL` | Extended library | Listen API |
| `LISTEN_AUTH_URL` | Extended library | Listen auth |

If `EXPO_PUBLIC_MSG91_WIDGET_ID` / `EXPO_PUBLIC_MSG91_WIDGET_TOKEN` are missing from the Pages build, OTP shows **“SMS verification is not configured yet.”** Local `.env` is not uploaded with git — copy the same values into Cloudflare, then **Redeploy**.

If Supabase URL/anon key are missing from the Pages build, Pay shows **“Membership service is unavailable”** because `getSupabase()` returns null. Local `.env` is not uploaded with git — copy the same values into Cloudflare.

Also set **Supabase Edge Function secrets** (Dashboard → Edge Functions → Secrets), not Pages:

- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `MSG91_AUTH_KEY` — account AuthKey from MSG91 widget **Server-Side Integration** dropdown
- `MSG91_REQUIRE_OTP=true`

## R2 bucket layout

Upload with [`scripts/upload-listen-to-r2.mjs`](../scripts/upload-listen-to-r2.mjs):

```text
catalog/essentials.json
audio/{trackId}/{fileId}.mp3
ambient/{soundId}.mp3
covers/{trackId}.webp
```

```bash
npm install -g wrangler
wrangler login
R2_BUCKET=praani-listen node scripts/upload-listen-to-r2.mjs \
  --mirror-dir "D:/Clone_wellness/listen-mirror-sample"
```

Connect a custom domain (e.g. `cdn.praani.com`) to the R2 bucket in Cloudflare dashboard. Enable CORS for your Pages origin.

Example CORS policy file is in [`docs/cloudflare-r2-cors.json`](./cloudflare-r2-cors.json). Apply it with:

```bash
wrangler r2 bucket cors put praani-listen --file docs/cloudflare-r2-cors.json
wrangler r2 bucket cors get praani-listen
```

## Local verify

```bash
npm run build:web
npm run serve:web
```

Smoke-test: Listen → Essentials play, Ambient, Extended library (after tapping load).

## SPA routing

Expo web export serves `index.html` for client routes. Cloudflare Pages **Single-page application** fallback should be enabled (or add `dist/_redirects` with `/* /index.html 200` if needed).

`npm run build:web` now writes `dist/_redirects` automatically.

## Workbox

[`workbox-config.js`](../workbox-config.js) caches Listen CDN media from `EXPO_PUBLIC_LISTEN_CDN_URL` and keeps extended-library patterns for Tier 2 only.
