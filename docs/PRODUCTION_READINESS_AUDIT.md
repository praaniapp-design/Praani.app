# Hey Linda — Production Readiness Audit & Phased Plan
Date: 2026-06-15 · Scope: everything except payment gateway (Stripe stays deferred)

## TL;DR
The app is in good shape on content/UI (phases 1-10 already shipped: safety
content cleaned, core flows rebuilt, visual polish done, 25-36 test suites
green as of 2026-06-12). The single biggest gap for "production grade" is
that **there is no real backend** — no accounts, no profile persistence, no
cross-device sync. Everything lives in `AsyncStorage` via `redux-persist`.
That's fine for a single-device preview, not for a published app where users
expect their progress to follow them.

Below: current status by your priority order (crashes > duplication/errors >
data mismatch > visuals > full functionality), then a phased plan to close
the gap, including the Supabase schema.

---

## 1. Crash risk — status: LOW, but unverified end-to-end today
- `tsc --noEmit` → **0 type errors** (full project compiles clean).
- App-wide `AppErrorBoundary` is wired in `App.tsx` — a thrown render error
  shows a "Try again" screen instead of a white-screen crash. Good safety net.
- Memory shows 25-36 jest suites green as of 2026-06-12, including a full
  `sessionWalkthrough` test that plays all 36 yoga classes to completion.
  I could not re-run the full suite in this session (sandbox timed out on the
  long jest run) — **recommend re-running `npm test -- --watchAll=false`
  locally/CI before each release** as a gate.
- `git status` shows ~155 files as "modified" vs the original open-source
  template (mostly boilerplate: `.github/*`, `LICENSE`, `.nvmrc`, etc.) —
  cosmetic/line-ending noise, not a functional risk, but worth one clean
  commit so the repo history isn't confusing.

**Action:** keep `npm run test:yoga` + full jest as a pre-publish gate. No
crash-causing issues found in this pass.

## 2. Duplication — status: addressed in phase 8, spot-checked clean
- Web grid double-width-constraint bug (yoga explore cards) — fixed.
- Course cover photo duplicates — `getYogaCourseCover` now guarantees a
  deterministic, neighbor-aware fallback for all 80 classes.
- Checked `pose-import-report.txt` / `pose-pocketyoga-import-report.txt` —
  no outstanding "duplicate" flags.

**Action:** none outstanding. Re-run `npm run report:pose-image-duplicates`
if you add new pose images.

## 3. Data mismatch / errors — status: gated, but no profile data exists yet
- `__tests__/contentQualityGate.test.ts` and `__tests__/yogaCatalogValidation.test.ts`
  already assert title↔content consistency, cover resolution, and safety
  content across all 563 poses / 80 classes.
- The **new gap**: once you add profiles + cloud sync (below), you introduce
  a second source of truth (Supabase) that can drift from the local
  `redux-persist` copy. The schema/plan below is designed to avoid that
  ("last write wins" with `updated_at`, one row per user per redux slice).

## 4. Looks/visuals — status: done through phase 10, no new issues found
No new visual issues surfaced in this pass. Visual QA going forward should
continue to be screenshot-driven (per your established workflow).

## 5. Full functionality — status: this is where the real work is
What exists today:
- Onboarding captures goal, experience level, and an **optional first name**
  — stored only in `redux` → `AsyncStorage` (device-local).
- Profile screen lets you set a display name (device-local), replay
  onboarding, clear yoga/all data, install PWA, view privacy/about links.
- Supabase client (`services/billing/supabase.ts`) exists but is **inert**
  until `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` are set —
  currently only used for billing/entitlements (which you're deferring).
- One migration exists (`supabase/migrations/20250520120000_billing.sql`):
  `profiles` + `stripe_subscriptions` tables, RLS, auto-create profile row on
  signup.

What's missing for "fully functional, profile creation + auto update":
1. **No account/profile creation flow** — nobody has a durable identity.
   "Replay welcome questions" and "Clear all data" are the only profile
   actions; there's no sign-in, so progress is tied to one browser/device.
2. **No cross-device sync ("auto update")** — yoga streaks, mood check-ins,
   favorites, daily routine, breathe settings all stay on one device.
3. **Profile fields are minimal** — name only; no goal/experience persisted
   server-side, no avatar, no timezone.

---

## Phased Plan (excluding payment gateway)

### Phase A — Backend foundation (this session's deliverable)
- ✅ New migration `supabase/migrations/20260615120000_profile_and_sync.sql`:
  - Extends `profiles` with `email`, `onboarding_goal`,
    `onboarding_experience`, `avatar_url`, `timezone`, `created_at`.
  - New `user_app_state` table: one JSONB row per user per redux slice
    (`yoga`, `mood`, `dailyRoutine`, `homePrefs`, `breatheFavorites`, etc.),
    RLS-scoped to `auth.uid()`, auto-touch `updated_at`.
  - Trigger keeps `profiles.email` in sync with `auth.users.email`.
- This is additive and idempotent — safe to run even if you already applied
  the billing migration.

### Phase B — Frictionless account creation ("profile creation")
Recommended approach: **anonymous-first auth**.
- On first launch, call `supabase.auth.signInAnonymously()` — every device
  instantly gets a stable `user_id` with zero friction (no signup screen
  blocking onboarding).
- Onboarding writes goal/experience/name to `profiles` (in addition to local
  redux) under that anonymous user.
- In Profile, add "Save your progress with email" — uses the **existing**
  `requestEmailLink` (magic link) to upgrade the anonymous user to a real
  email-linked account. No passwords to manage, ever.
- On a new device, "Sign in with email" magic link → same `user_id` →
  Phase C sync pulls everything down.

### Phase C — Auto-sync ("auto update")
- New `services/sync/userStateSync.ts`:
  - On auth ready + app foreground: pull each `user_app_state` row, merge
    into redux by `updated_at` (cloud wins if newer than local
    `client_updated_at`, else push local).
  - Debounced push (e.g. 5s after last change) for `yoga`, `mood`,
    `dailyRoutine`, `homePrefs`, breathe/listen favorites slices.
  - Works offline — falls back to local `redux-persist` exactly as today.
- Add a small "Synced just now / Sync error" indicator in Profile so issues
  are visible (ties back to your #1 priority — surfacing sync errors instead
  of silent data loss).

### Phase D — Polish & store readiness
- Replace "Membership plans are coming soon" copy once Phase B ships (it's
  fine to leave as-is while billing is deferred).
- Confirm `privacyPolicyUrl`/`aboutUrl` (currently `webheylinda.netlify.app`)
  are live before submitting to stores.
- Re-run full jest + `npm run validate:yoga-catalog` as a final gate.

---

## What I need from you to start Phase B/C
1. **Supabase project**: if you don't have one, create a free project at
   supabase.com (takes ~2 min). Send me the **Project URL** and **anon
   public key** (Settings → API) — these are safe to put in `.env`, not
   secrets. Do NOT send the `service_role` key over chat.
2. Run the new migration (`supabase/migrations/20260615120000_profile_and_sync.sql`)
   in the Supabase SQL editor, or tell me to talk you through it.
3. Confirm: is "auto update" what I described above (progress follows you
   across devices), or did you mean the *app itself* auto-updating
   (PWA/service-worker update prompts)? I can do both, but want to build the
   right one first.
4. Auth method preference: magic-link email (no passwords, recommended) vs.
   email+password vs. Google/Apple sign-in (more setup, store review
   implications).

If Supabase ends up being too much friction at any point, the fallback you
mentioned (a simple Google Form) only works for one-off feedback collection —
it can't power live profile sync inside the app, so I'd recommend sticking
with Supabase for this piece specifically.
