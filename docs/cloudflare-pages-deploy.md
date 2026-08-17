# Cloudflare Pages deploy (web PWA)

Replaces Netlify for the Praani web app. Listen **audio** lives on **Cloudflare R2** (`EXPO_PUBLIC_LISTEN_CDN_URL`), not in the Pages build.

## Pages project

| Setting | Value |
|---------|--------|
| **Build command** | `npm run build:web` |
| **Build output directory** | `dist` |
| **Node version** | 20+ |

## Environment variables (Pages → Settings → Environment variables)

| Variable | Purpose |
|----------|---------|
| `EXPO_PUBLIC_LISTEN_CDN_URL` | R2 public CDN URL |
| `EXPO_PUBLIC_SITE_URL` | Pages URL for Checkout redirects |
| `EXPO_PUBLIC_SUPABASE_URL` | Optional billing |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Optional billing |
| `MEDITO_APP_KEY` | Extended library (Tier 2) |
| `MEDITO_CONTENT_BASE_URL` | Extended Listen library API |
| `MEDITO_AUTH_URL` | Extended Listen library auth |
| `FREE_ESSENTIALS_TRACK_IDS` | Optional; defaults to catalog `isFree` |
| `FREE_MEDITO_TRACK_IDS` | Optional extended-library free tracks |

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
  --mirror-dir "D:/Clone_wellness/medito-mirror-sample"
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
