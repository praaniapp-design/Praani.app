# QA findings log

Append-only. Newest at top.

---

## F-030 — Go-live audit 2026-09-24 (production https://praani.app)

**Build:** https://praani.app · repo at run `b0709f0`; URL fix pushed `f5f6eb4` (await Pages deploy)  
**Razorpay client key mode:** **LIVE** (`rzp_live_TYoTUrtgxDQZYy`) — checkout abandoned policy; no completed charge  
**Status doc:** [go-live-run-status-2026-09-24.md](./go-live-run-status-2026-09-24.md)

### Phase gates (this run)

| Phase | Result | Notes |
|-------|--------|-------|
| 0 Env | **Pass** | LIVE Razorpay; billing on; Cloudflare |
| 1 First 90s | **Pass** | Skip → Home |
| 2 Libraries | **Pass w/ notes** | Breathe leave OK; yoga/listen Start inconclusive in automation |
| 3 OTP UI | **Pass** | Back → `/`; invalid mobile disables Send; no auto-send |
| 4 Money | **Pass w/ waivers** | Pay → Confirm mobile gate; no SMS / no Razorpay abandon |
| 5 Claim gate | **Pass** | Non-Pro headphones → Back `/` |
| 6 Links | **Pass** | join, legal, NotFound, habits, video, clear-head |
| 7 Ship | **SHIP WITH WAIVERS** | W1–W5 owner |

### Findings

#### F-030a — Daily Flow Customize leave leaves URL `/daily-flow` (Major → Fixed in repo)
- **Sev:** P1
- **Status:** Fixed `f5f6eb4` — `DailyFlowComposerScreen` uses `goToMainHome` for header / week reset
- **Steps:** Home → Customize daily flow → Go back
- **Expected:** Home with URL `/`
- **Actual (live `b0709f0`):** Home UI with URL still `/daily-flow`
- **Note:** Not live on praani.app until Cloudflare deploys `f5f6eb4`

#### F-030b — Yoga Start / Listen Play inconclusive under automation (Open)
- **Sev:** P2 / investigate
- **Status:** Open — manual device tap recommended
- **Note:** `aria-label` click did not navigate; no paywall surfaced. May be RN-web automation, not product.

### Automated
- typecheck / lint 0 errors; Jest 118 Pass; Deno edge 25 Pass; copy:lint pre-existing fail on verify/recovery strips

---

## F-029 — Go-live audit 2026-09-18 (local web `fca46d2` + uncommitted nav/claim fixes)

**Build:** `http://localhost:8081` · git `fca46d2` + local changes (claim Back Home, OTP Back Home, go-live docs)  
**Razorpay client key mode:** **LIVE** (`rzp_live_…`) — do not complete real pay in automated QA without owner approval  
**MSG91:** mobile widget ≠ claim-email widget (verified distinct)  
**Edge functions ACTIVE:** member-auth, create/verify-razorpay, razorpay-webhook, verify-org-email, submit-welcome-kit-claim, capture-onboarding-lead, get-payment-receipt, log-client-error (+ legacy submit-headphone-claim still ACTIVE)

### Phase gates (this run)

| Phase | Result | Notes |
|-------|--------|-------|
| 0 Env | **Pass** | Widgets distinct; functions live; Expo 200; **LIVE Razorpay flagged** |
| 1 First 90s | **Pass** | Skip → Home; claim Back → `/`; membership Back → `/` |
| 2 Libraries | **Pass w/ notes** | Yoga/Listen/Habits/Video/Clear-head/Breathe open; session Close works |
| 3 OTP UI | **Pass after fix** | Sign-in OTP Back stuck → fixed |
| 4 Money | **Waived (owner)** | No live OTP / no live charge this run |
| 5 Claim full | **Waived (owner)** | Non-Pro pay-first + Back Home **Pass** |
| 6 Links/PWA | **Pass w/ notes** | Deep links; NotFound; Join → Home |
| 7 Ship | **SHIP WITH WAIVERS** | W1–W3 deferred by owner 2026-09-18 |

### Findings

#### F-029a — OTP Sign-in Back stuck (Blocker → Fixed this run)
- **Sev:** P0
- **Status:** Fixed in `OtpVerifyScreen.tsx` + `navigateToMain.ts`
- **Steps:** Profile → Sign in → ← Back
- **Expected:** Leave OTP
- **Actual:** Stayed on `/OtpVerify?reason=signin` (`goBack` no-op / URL not cleared)
- **Fix:** Always `resetToMainHome`; clear **any** web path to `/` on reset; a11y label on back

#### F-029b — Hub “Back to home” leaves deep URL (Major → Mitigated)
- **Sev:** P1
- **Status:** Mitigated — `navigateToMain` now clears web path to `/`
- **Steps:** Home → Breathe → Back to home
- **Expected:** URL `/`
- **Actual (before):** Home UI with URL still `/breathe`
- **Fix:** `clearWebPathToHome()` inside `navigateToMain`

#### F-029c — Sign-in OTP copy over-explains (Major polish / premium)
- **Sev:** P2
- **Status:** Open
- **Copy:** “We'll send a 4-digit code…” + “Optional — verify with a one-time OTP” on **Sign in** feels redundant / mechanism-y vs ProductCopy voice rules

#### F-029d — Breathing session Close missing from a11y tree until DOM probe (Minor)
- **Sev:** P3
- **Status:** Open
- **Note:** Close has `aria-label="Close session"` but not always in accessibility snapshot; works via DOM

#### F-029e — LIVE Razorpay on local `.env` (Release risk)
- **Sev:** P0 process
- **Status:** Open — owner waived live pay test this run; keep key-mode awareness
- **Note:** Prefer `rzp_test_` for QA to avoid accidental live charges

### Pass highlights
- Onboarding skip → Home (not claim)
- `/membership` plan UI premium; Back → Home
- `/membership/headphones` non-Pro gate; Back → Home (claim URL clear works)
- `/join` → Open Praani → Home
- Unknown path → Oops → Return home
- `/legal/terms` loads with Go back
- Corporate/Public pricing visible ₹1,999 / ₹3,999

---

## F-028 — Wave 0 payment/auth ship blockers (production test program)
- **Sev:** P0
- **Module:** billing / member-auth / push / RLS
- **Status:** Fixed
- **Findings → fixes:**
  - R-001 ₹1 `memberType` body bypass — server prices from DB only; test tier removed from `_shared/pricing.ts`
  - R-002 Unlimited PIN unlock — 5 attempts then 15m lockout (`pin_failed_attempts` / `pin_locked_until`)
  - R-003 PIN-less paid account takeover — re-register blocked when `kit_payments` captured/created
  - R-004 Double open orders — cancel `created` before new order; verify idempotent on captured
  - R-005 `send-web-push` open without secret — fail closed if `PUSH_SEND_SECRET` unset
  - R-006 Client `headphone_claims` insert — policy dropped (migration `20260907160000_security_hardening_wave0.sql`)
- **Evidence:** `supabase/functions/_tests/wave0_security_regressions_test.ts`, `docs/qa/risk-register.md`

---

## F-027 — Production deploy pending
- **Sev:** n/a
- **Module:** release / deploy
- **Status:** Closed — `origin/main` at `6fcd4ba`; pushed 2026-09-02; Netlify auto-deploy from `main`
- **Resolution:** Ship-readiness commit includes CheckIn light theme, membership UX, receipt flow. Production smoke on `praani.app`: `/checkin`, `/listen/player`, `/daily-flow/studio`, Home, `theme-color` `#2E5E4E` — all pass. Confirm Netlify env has `EXPO_PUBLIC_BILLING_DISABLED=true`.

---

## F-026 — Release review R7 automated gate
- **Sev:** n/a
- **Module:** release-review / R7
- **Status:** Automated Pass — manual Phase 1 smoke + media matrix before deploy
- **Resolution:** `typecheck` 0 errors; `lint` 0 errors; jest 243/243; `build:web` pass. See `docs/qa/release-review/R7-release-gate.md`.

## F-025 — Web/PWA compat (R6)
- **Sev:** P1/P2
- **Module:** web / UI
- **Status:** Fixed
- **Resolution:** Banner priority; Walk hidden on desktop web; Home max-width; KAV; haptics guards; load-failure UI; PWA theme-color.

## F-024 — Content integrity (R5)
- **Sev:** P1
- **Module:** content
- **Status:** Fixed
- **Resolution:** Unwired sound tracks removed; bundled essentials off Netlify; YT dedupe; guided empty-state copy.

## F-023 — Deep-link param crashes (R4)
- **Sev:** P0
- **Module:** nav
- **Status:** Fixed
- **Resolution:** Safe UI for `/listen/player` and `/daily-flow/studio` without params.

## F-022 — Theme token contract (R3)
- **Sev:** P0-class
- **Module:** theme
- **Status:** Fixed
- **Resolution:** Restored missing theme tokens + `__tests__/themeContract.test.ts`.

## F-021 — Reachability + dead code (R2)
- **Sev:** P2
- **Module:** nav
- **Status:** Fixed
- **Resolution:** CheckIn + Pose library wired; 19 dead components removed.

## F-020 — Code health gate (R1)
- **Sev:** n/a
- **Module:** infra
- **Status:** Fixed
- **Resolution:** `npm run typecheck`; CI npm/Node 20; 67 TS errors → 0.

---

## F-019 — YogaHome Start bypassed membership gate
- **Sev:** P1  
- **Module:** yoga / billing  
- **Status:** Fixed  
- **Finding:** Hub `startCourse` navigated to `GuidedSession` without `tryYogaCourse`; Explore CourseDetail correctly showed Unlock for non-free IDs.  
- **Resolution:** YogaHome uses `tryYogaCourse` before navigate.

## F-018 — GuidedVideoPlayer deep-link leave empty stack
- **Sev:** P1  
- **Module:** video / nav  
- **Status:** Fixed  
- **Resolution:** `leavePlayer()` → `Main` when `!canGoBack()` (same pattern as breathe/Medito).

## F-017 — ListenSoundscapesCard unused on Medito hub
- **Sev:** P2  
- **Module:** meditate  
- **Status:** Fixed  
- **Resolution:** Wired on `MeditoHome` → `MeditoBackgroundSounds`.

## F-016 — YogaExplore unreachable from YogaHome
- **Sev:** P2  
- **Module:** yoga  
- **Status:** Fixed  
- **Resolution:** “Browse all courses” on YogaHome → `YogaExplore`.

## F-015 — BreathingTechniqueDetail crash (missing BreatheTheme.phase)
- **Sev:** P0  
- **Module:** breathe  
- **Status:** Fixed  
- **Finding:** `/breathe/technique/coherent` → “Cannot read properties of undefined (reading 'inhale')” in `BreathePhasePreview`.  
- **Root cause:** Theme migration dropped `phase` from `BreatheTheme`.  
- **Resolution:** Restored `phase.inhale|hold|exhale` colors. Verified detail + duration Start.

## F-014 — Phase 1 web complete smoke (Pass web / open device)
- **Sev:** n/a  
- **Module:** phase-1  
- **Status:** **Web Pass** (2026-08-21) — P0 = 0 on exercised web rows  
- **Custom Daily Flow:** Save path → Home “My daily flow · 4 sessions” → Start → `daily-custom` Step 1/4 Box breathing → Continue → yoga `morning-flow` step 1 → Close breathe exits to Home.  
- **Mood:** `/mood-journey` Start Stay steady → `mood-calm` → Close → Home.  
- **Overlap:** Sounds Rain → `/breathe/coherent` (no NOW PLAYING); Medito Power of Love → `/video/player/breath-478-sleep` (no Power title; 1 YT iframe for video).  
- **Deep links:** clear-head, mood-journey, daily-flow, walk, habits, yoga, video/player — open correct screens.  
- **Still open for Phase 7:** Android/iOS hardware back + OS background (F-002); CheckIn N12; Composer reorder D3; suggested weekday Start C6 while custom mode on.

## F-013 — Claim banner allowlist (tabs only)
- **Sev:** P2  
- **Module:** billing UI  
- **Status:** Fixed  
- **Finding:** Banner still intercepted Habit Add back and other stack chrome after F-008/F-009.  
- **Resolution:** Show banner only on main tab leaf routes (`HomeScreen`, `Sound`, `StatsScreen`, `ProfileScreen`, …); hide elsewhere.

## F-012 — MeditoPlayer deep-link close with empty stack
- **Sev:** P1  
- **Module:** meditate / nav  
- **Status:** Fixed  
- **Finding:** Same class as F-011 — `goBack()` no-op when opened via deep link.  
- **Resolution:** `handleClose` → `Main` when `!canGoBack()`.

## F-011 — BreathingSession Done stuck on deep link
- **Sev:** P1  
- **Module:** breathe / nav  
- **Status:** Fixed  
- **Finding:** `/breathe/box` complete → Done called `navigation.goBack()` with empty stack → stayed on Session Complete.  
- **Resolution:** `leaveSession()` uses `canGoBack()` else `navigate('Main')`. Composer Save uses the same pattern.

## F-009 — Headphone claim banner intercepts player chrome (web)
- **Sev:** P2  
- **Module:** billing UI / media  
- **Status:** Fixed (same change as F-008 expansion)  
- **Finding:** Banner overlay blocked Medito “Close session” and Guided Video “Go back” clicks until dismissed.  
- **Resolution:** Also hide banner on `MeditoPlayer`, `GuidedVideoPlayer`, `BreathingSession`.

## F-008 — Membership headphone claim banner overlays CBT journey
- **Sev:** P2  
- **Module:** cbt / billing UI  
- **Status:** Fixed  
- **Resolution:** `HeadphoneClaimBanner` hides on `CbtJourneyHub` / `CbtJourneyPlay` via `rootNavigationRef` (banner sits outside `NavigationContainer`, so `useNavigationState` was invalid — briefly crashed app until ref-based fix).  
- **Verify:** Web `/clear-head` + `/clear-head/boss-scolded` — no Claim button in a11y tree.

## F-010 — Phase 1B web media-stop smoke (partial Pass)
- **Sev:** n/a  
- **Module:** media  
- **Status:** Superseded by F-014 (full web media + overlap Pass)  
- **Sounds:** Play Rain → NOW PLAYING → tab Home. UI cleared; `useFocusEffect` stop path exercised. (expo-av web exposes no `<audio>` DOM — cannot assert HTMLAudioElement pause.)  
- **Medito:** Power of Love playing → Close session → Medito home. Unmount `unloadAll()` path exercised. Ambient+main both unloaded in code.  
- **Guided video:** Day 1 BK meditation Play → Pause control active → Go back → **0 YouTube iframes** on library.  

## F-006 — Unit gate (catalog / mood / daily flow / reset walk)
- **Sev:** n/a  
- **Module:** automation  
- **Status:** Pass (2026-08-21)  
- **Command:** jest moodFlowEngine, guidedVideos, dailyFlowWeek, resetFlowNavigation.walk, breathingTechniques, listenEssentials  
- **Result:** exit 0 — does **not** replace Phase 1 manual media/back matrix  

---

## F-007 — Web smoke: CBT Boss path reaches solution cards (Pass)
- **Sev:** n/a  
- **Module:** cbt  
- **Status:** Pass (2026-08-21, Chrome via localhost:8081)  
- **Build:** `d123f2e`  
- **Steps:** Onboarding → Skip to Home (landed on Clear your head via prior `/clear-head` route) → Boss gave hard feedback → work deliverable → clear fix → own it → **24-hour repair plan** + **Short status line** cards shown with Done / Answer again / Pick another situation.  
- **Notes:** Deep link `/clear-head` still requires completing welcome/onboarding first on fresh profile.

## F-001 — Baseline: uncommitted CBT / mind-tools on working tree
- **Sev:** P2 (process)  
- **Module:** nav / cbt  
- **Status:** Fixed  
- **Resolution:** Pushed in `d123f2e` (CBT + Home entry + QA docs).

## F-002 — MeditoPlayer `staysActiveInBackground: true`
- **Sev:** P1 candidate (product decision) / P0 if audio survives **in-app** navigation  
- **Module:** media / meditate  
- **Status:** Needs manual confirm on device; web Close session smoke OK (F-010)  
- **Code:** `screens/MeditoPlayerScreen.tsx` — `Audio.setAudioModeAsync({ staysActiveInBackground: true })`  
- **Expected product rule:** Leaving the player screen (back / other route) must unload. Backgrounding the **app** may continue audio (meditation UX) — **document** which is intended.  
- **Test:** Play track → header back → Home must be silent. Play → home button (OS) → optional continue; returning to app then leaving player must still clean up.

## F-003 — Guided video depends on unmount destroy
- **Sev:** P1 if modal keeps mounted  
- **Module:** media / video  
- **Status:** Web smoke Pass (F-010 — 0 iframes after back); Android/iOS ☐  
- **Code:** `GuidedYoutubePlayer` destroys player in effect cleanup; `GuidedVideoPlayer` is stack modal.  
- **Test:** Play → back → immediately confirm no YouTube audio under Home; rapid open second video.

## F-004 — SoundTherapy focus cleanup looks solid (positive)
- **Sev:** n/a  
- **Module:** sounds  
- **Status:** Code Pass; web tab-leave smoke Pass (F-010); Android ☐  
- **Code:** `useFocusEffect` + unmount `stop()` in `SoundTherapyScreen.tsx`.

## F-005 — Breathing audio release on unmount (positive)
- **Sev:** n/a  
- **Module:** breathe  
- **Status:** Code Pass; manual ☐  
- **Code:** `BreathingExercise` calls `releaseBreatheSessionAudio` on cleanup.

---

## Template

```text
## F-XXX — Title
- Sev:
- Module:
- Status: Open|Fixed|Waived
- Build/SHA:
- Platform:
- Steps:
- Expected:
- Actual:
- Media still playing? Y/N
```
