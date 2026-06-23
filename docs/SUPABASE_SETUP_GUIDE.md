# Setup Guide: Free Supabase Project + Google Sign-In
For Logan — everything below is free. No credit card required for Supabase
free tier or Google OAuth credentials.

You can do this yourself (15-20 min) and paste me the values, OR ask me to
walk you through it live in the browser step by step — either works.

---

## Part 1 — Create the Supabase project (free)
1. Go to https://supabase.com → "Start your project" → sign in with GitHub
   or email.
2. Click "New project".
   - Name: `heylinda` (or anything)
   - Database password: generate one, save it somewhere safe (you won't need
     it day-to-day, only for direct DB access).
   - Region: pick one close to your users.
   - Plan: Free.
3. Wait ~2 min for it to provision.
4. Go to **Project Settings → API**. You'll see:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon public** key (long string starting with `eyJ...`)
5. Send me both of these — they are safe to share, they're meant to be
   public (used in the app's `.env`). Do **not** send the `service_role`
   key.

## Part 2 — Run the database migration
1. In Supabase, open **SQL Editor → New query**.
2. Paste the contents of `supabase/migrations/20250520120000_billing.sql`
   (run it first — creates `profiles`/`stripe_subscriptions`).
3. Then paste `supabase/migrations/20260615120000_profile_and_sync.sql` and
   run it (adds profile fields + `user_app_state` sync table).
   - Or: tell me "run the migrations" once you've given me API access via
     the SQL editor / a Postgres connection string, and I can do it via the
     browser for you.

## Part 3 — Google Sign-In (free, ~10 min)
Google sign-in needs a free OAuth Client from Google Cloud Console, then you
paste its ID/secret into Supabase.

1. Go to https://console.cloud.google.com/ → create a project (e.g. "Hey
   Linda").
2. Go to **APIs & Services → OAuth consent screen**:
   - User type: External
   - App name: Hey Linda, support email: your email, add your email as
     developer contact.
   - Scopes: default (email, profile) — no special scopes needed.
   - Publish the app (or leave in "Testing" while you're the only tester —
     but Testing mode limits to 100 test users, so Publish when ready).
3. Go to **APIs & Services → Credentials → Create Credentials → OAuth client
   ID**:
   - Application type: Web application
   - Authorized redirect URI: copy this from Supabase first (next step) —
     it looks like `https://xxxxx.supabase.co/auth/v1/callback`.
4. In Supabase: **Authentication → Providers → Google** → toggle on → paste
   the **Client ID** and **Client Secret** from Google Cloud → Save.
5. Send me: confirmation it's enabled (you don't need to send me the
   secret — it stays in Supabase, not in the app).

## Part 4 — Magic link (already free, no setup)
Supabase's built-in email magic link works out of the box on the free tier
(rate-limited to a few emails/hour on free — fine for early access). Nothing
to configure for Part 4 itself; I'll wire the UI.

---

## What to send me when ready
- [ ] Supabase Project URL
- [ ] Supabase anon public key
- [ ] Confirmation Google provider is enabled in Supabase (or ask me to
      walk you through Parts 1-3 live)

Once I have the URL + anon key, I'll:
1. Update `.env` with `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
2. Run/verify the migrations.
3. Build the sign-in screen (Google button + "email me a link" fallback) and
   wire profile creation + cross-device sync.

---

## Status (2026-06-15) — code is done, 2 steps left for you

`.env` is wired with your Project URL + publishable key. Every install now
gets a free anonymous Supabase account automatically (no UI, no signup
screen) — that's the foundation for "profile creation" and "auto update".
The Profile screen now has a **"Save your progress"** card (Google button +
email magic-link fallback) and cross-device sync runs automatically once
signed in.

Two things only you can do (both free, ~10-15 min total):

### 1. Run both migrations in SQL Editor
Supabase dashboard → your project → **SQL Editor → New query**. Run these
two files **in this order** (copy-paste the whole file contents, click Run):

1. `supabase/migrations/20250520120000_billing.sql`
2. `supabase/migrations/20260615120000_profile_and_sync.sql`

Both are idempotent — safe to re-run if you're not sure whether they already
ran.

### 2. Enable Google sign-in + allow linking
The "Continue with Google" button calls `auth.linkIdentity()`, which upgrades
a device's anonymous account to a real one. This requires:

1. **Authentication → Sign In / Providers → Google** → toggle on, paste the
   Client ID + Secret from Google Cloud Console (Part 3 above covers
   creating these — your console project `coral-balancer-476814-t5` works
   fine for this).
   - Redirect URI to put in Google Cloud's OAuth client: copy it from the
     Supabase Google provider screen — looks like
     `https://dmjipukyyobvtyuwxowx.supabase.co/auth/v1/callback`.
2. **Authentication → Settings → User Signups** → make sure **"Allow manual
   linking of identities"** is turned ON. Without this, `linkIdentity()`
   fails with "Manual linking is disabled".

Magic link (email fallback) needs nothing extra — it works as soon as the
migrations above have run (so `profiles.email` stays in sync).

### Once both are done
- A returning visitor on the same device keeps their progress automatically
  (anonymous account persists).
- Tapping "Continue with Google" or sending a magic link turns that into a
  permanent account they can sign into on any device, and their yoga/mood/
  routine/home-prefs/meditation progress syncs both ways (last-write-wins by
  timestamp).
- Nothing breaks if you skip this — the app just keeps working fully
  on-device as it does today, anonymously.
