# Netlify deploy (free Web PWA)

## Build settings

Committed in [`netlify.toml`](../netlify.toml):

- **Build command:** `npm run build:web`
- **Publish directory:** `dist`

## Environment variables (Site settings → Environment variables)

| Variable | Free PWA launch |
|----------|-----------------|
| `EXPO_PUBLIC_SUPABASE_URL` | Leave **empty** (unlocks all content) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Leave **empty** |
| `LISTEN_APP_KEY` | Production key for the extended Listen library |
| `LISTEN_CONTENT_BASE_URL` | `https://v2.api.listen.dev/` (or production URL) |
| `LISTEN_AUTH_URL` | `https://auth.listen.dev/` |
| `EXPO_PUBLIC_SITE_URL` | `https://praani.app` |

Do **not** set Stripe or `FREE_*_IDS` until billing is enabled.

## Local verify before deploy

```bash
npm run build:web
npm run serve:web
```

Open http://localhost:4173 and smoke-test Home, Breathe, Yoga, and Listen.
