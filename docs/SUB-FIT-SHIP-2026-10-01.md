# Subscription-fit ship — 2026-10-01

**Branch:** `preview/sub-fit-90s-kit`  
**Remote:** `bb109098/Praani-from-wellness` only (never wellness / live praani.app)  
**Base:** `preview/ceo-launch-p0` @ `d9e1a21`  
**Local Expo:** `http://127.0.0.1:8082` (left running)  
**Tunnel:** `https://investigate-inline-independence-pdas.trycloudflare.com`  
**TZ:** Asia/Calcutta (IST)

---

## Hard locks — status

| Lock | Status |
| --- | --- |
| Home = Wednesday Open / Daily Flow studio (no sphere on Home) | **PASS** |
| Center green FAB → Moment sphere → time-based session | **PASS** |
| Walk stays on Home | **PASS** |
| Corporate free Praani earbuds — no [banned wording] / [banned wording] | **PASS** |
| Listen audio replacement | **OUT OF SCOPE** |

---

## Wellness copy beats shipped

### First 90s (1–5)

1. **Hero/promise:** `One Moment for right now.` — under Home greeting (`StudioHeader`)
2. **Moment CTA:** `Start · ~90 sec` under recommended title on Moment sphere
3. **Daily Flow:** eyebrow `Today's plan` on `StudioTodayBlock`
4. **In-flow cue:** `At your desk is fine.` on session ready
5. **Soft done:** `You reset. Nice work.` + secondary `Another Moment` — **never** auto-opens membership

### Membership (6–8) — only after ≥1 complete

6. **Invite title:** `Keep your desk-day resets.`
7. **Kit:** `Corporate membership includes a free free Praani earbuds (earbuds).`
8. **Dismiss:** `Not now` — `clearFirstCompletion` once; no retry sheet that session

---

## What changed

### A) First 90 seconds
- Home promise line + Daily Flow “Today’s plan” + helper clarifying green Moment vs plan
- First-open coach tip aligned to promise / FAB / Walk-on-Home
- Moment sphere: session title + `Start · ~90 sec` CTA
- Session ready cue: desk-safe
- Soft-done overlay after finish (Done → Home + invite; Another Moment → sphere, invite deferred to next Home)

### B) Membership + kit
- First-complete modal uses Wellness invite + kit + Not now
- Plan card note deepens kit (free earbuds · free with membership)
- Progress glance: “I used this this week” when `daysThisWeek > 0`
- Preview: mobile-verify nudge hidden when `EXPO_PUBLIC_BILLING_DISABLED` (does not block first-90s)

---

## Founder demo path

1. Open `http://127.0.0.1:8082` (or tunnel if noted). Skip onboarding as guest if shown.
2. **Home:** promise `One Moment for right now.` · Daily Flow eyebrow `Today's plan` · helper + tip · **no** sphere on scroll · Walk on modality row.
3. Tap **green Moment** FAB → sphere → recommended title + **Start · ~90 sec** → Yes path.
4. Session ready shows **At your desk is fine.** Complete (~90s or Skip).
5. Soft done: **You reset. Nice work.** → **Done** (invite) or **Another Moment** (no invite yet).
6. After Done: invite **Keep your desk-day resets.** + kit line → **See membership** or **Not now**.
7. **Membership** plan: Corporate card shows Free Praani earbuds (earbuds).
8. After practice: Home stats glance **I used this this week** when applicable.

---

## Honest gaps

1. Soft done adds a **Done** primary so invite can fire cleanly; Wellness beat listed only the affirmation + Another Moment.
2. Invite after **Another Moment** waits until next **Home** mount (deferred), not mid-sphere.
3. Progress glance is copy on existing stats bar — not a new Progress backend.
4. Listen / Soft Listening audio diversity still overnight gaps (out of scope here).
5. First-open tip still dismisses into AsyncStorage — clear storage to re-see.
6. Tunnel was already up for `:8082` — URL above; re-run cloudflared if it dies.

---

## Files touched (primary)

- `constants/HomeStudioTheme.ts`, `constants/ProductCopy.ts`
- `components/home/studio/StudioHeader.tsx`, `StudioTodayBlock.tsx`, `StudioStatsBar.tsx`
- `components/home/coach/FirstOpenCoachHint.tsx`
- `components/home/moment/MomentHomeZone.tsx`
- `components/navigation/WalkCenterButton.tsx`
- `moment/screens/MomentSessionScreen.tsx`, `moment/content/copy.ts`
- `redux/membershipPromptSlice.ts`
- `components/billing/BillingPaywallProvider.tsx`
- `components/membership/PlanSelector.tsx`
- `screens/Home/concepts/HomeConceptStudio.tsx`
- `docs/SUB-FIT-SHIP-2026-10-01.md`
