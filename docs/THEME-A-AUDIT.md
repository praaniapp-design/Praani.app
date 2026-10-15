# Theme A "Evergreen Night": app-wide audit (15 Oct 2026)

**Source of truth:** `constants/theme.ts`. Legacy theme files (`HomeStudioTheme`, `PraaniTheme`, `AppTheme`, `HabitTheme`, `YogaSessionTheme`, `Breathe*`, `moment/theme/tokens.ts` palettes, `resetPalette`) now derive from it or are set to its values. So the old light tokens can't come back through a screen that still imports them.

**Design system:** `components/ds/` contains:
- `Text`: display/title/heading/body/caption/eyebrow/price.
- `Button`: primary mint / secondary hairline / quiet.
- `Card`: 24 radius, 8% mint hairline, inner gradient.
- `Screen` + `Atmosphere`: radial glow + 2.5% grain, 24px margins.
- `Sheet`.
- `PressScale`: spring to 0.97, light haptic on native, 44px minimum.
- `useEntrance`: 520ms, 12px rise, 60ms stagger.
- `useBreath`: 8s sphere breath with counter-phase halo.

All motion respects reduce-motion.

**Method:**
- Playwright at 390px with a fresh profile.
- `scripts/shot-theme-a.mjs` covers the full new-user journey (30 frames).
- `scripts/shot-theme-a-routes.mjs` visits 25 routes, takes a viewport shot and a scrolled-to-bottom shot of each, and runs an automatic "light block" detector: a box of 120×60px or larger with background luminance >170 counts as a hit.
- **Final result: 0 light blocks on every route.**

| Screen / state | Shot | Theme | Declutter | Contrast / tap | Notes / fixes |
|---|---|---|---|---|---|
| Boot / loading | (html shell) | ✅ | ✅ | ✅ | `public/index.html`, `AppBootstrapScreen`, manifest, splash all `#0B1411` |
| Welcome | theme-a-01 | ✅ | ✅ | ✅ | |
| Welcome gate (name/mobile) | theme-a-02 | ✅ | ✅ | ✅ | Grey form card fixed (light rgba). Placeholder/labels lifted to AA |
| Privacy promise | theme-a-03, route-privacy-promise | ✅ | ✅ | ✅ | Card removed; honest copy (see below) |
| Mind flow 1–3 + pick | theme-a-04..07, 15, 16 | ✅ | ✅ | ✅ | |
| Reset player | theme-a-08 | ✅ | ✅ | ✅ | New PlaybackControls: progress, Back 10s, labelled Play/Pause, 52/68px targets |
| Outcome / done | theme-a-09, 10 | ✅ | ✅ | ✅ | |
| Earbuds moment (after first reset) | theme-a-11 | ✅ | ✅ | ✅ | Copy cut to one title + one line |
| Membership (Plan) | theme-a-12, route-membership | ✅ | ✅ | ✅ | Price first; 3 benefits + earbuds kit; terms visible (one payment, 12 months, no auto-renew, kit ships after payment) |
| Welcome Kit claim (locked) | route-membership_headphones | ✅ | ✅ | ✅ | |
| Home | theme-a-14, home-variant-b | ✅ | ✅ | ✅ | Rebuilt on ds; 4 variants reviewed, B shipped. No sphere |
| Explore / resets | theme-a-17, 18, route-resets | ✅ | ◐ | ✅ | Kept; programs shelf + "Right now" list |
| Program overview / intro / reset / action / day done | theme-a-19..23, 29 | ✅ | ✅ | ✅ | |
| Moment (centre button) | theme-a-30, route-moment | ✅ | ✅ | ✅ | Sphere lives here |
| Progress (empty + active) | theme-a-25, route-stats | ✅ | ✅ | ✅ | Empty card was `PraaniTheme.ink` (now light) → dark card, mint CTA, copy shortened |
| Sounds | theme-a-26, route-sound | ✅ | ✅ | ✅ | Eyebrow and explanations removed |
| You / Profile | theme-a-27, route-profile | ✅ | ✅ | ✅ | Light listening card + grey membership card fixed; subtitle removed; privacy row honest |
| Breathe, Walk, Yoga, Video library | route-breathe/walk/yoga/video | ✅ | ◐ | ✅ | Legacy modality hubs: dark; copy still longer than the core path |
| Clear your head, Habits, Daily flow, Reset picker, Explore studio, Mood journey | route-* | ✅ | ◐ | ✅ | Legacy, off the main path (reachable from Home movement / deep links) |
| Sheets, dialogs, overlays | ConfirmDialog, PaywallSheet, BillingPaywallProvider, SessionRecoveryModal, CheckoutPreparing, IosAddToHome, FormSelect | ✅ | — | ✅ | Light scrims fixed |
| Offline banner | — | ✅ | — | ✅ | Was ink-on-light |
| 404 | route-nope-404 | ✅ | ✅ | ✅ | |

◐ means themed and readable, but not yet cut to the one-headline / one-line rule.

## Privacy wording

What the code does:
- Moment answers and reset/course history live in device storage (`moment/state/resetStore.ts`, `programStore.ts`).
- When signed in, mood and practice totals sync to the member's own Supabase rows (`services/sync/userStateSync.ts`, `practiceDailyRollup.ts`).
- There is no employer or company view anywhere.

Chosen wording: **"Your answers stay on this phone. Praani has no employer view."**, plus a line that signed-in progress backs up to the member's own account.

"Stays on your phone" is not used for everything, and neither is "we never share", because cloud sync exists and a promise about future behaviour can't be shown in code. Places changed:
- `PrivacyPromise.tsx`
- `Profile/index.tsx`
- `MembershipValueStack.tsx`
- `PraaniBudsStep.tsx`

## Accessibility

- Text tokens on `#0B1411`: primary 16.9:1, secondary 8.3:1, muted 5.0:1, accent 10.6:1 (all AA).
- Body text is 15–16px in ds and the core path; tab labels raised to 12px.
- Icon buttons in ds/player/Home carry `accessibilityLabel`.
- The legacy modality hubs still contain some 11–13px captions; next pass.

## Not done / next

- Rewriting the legacy modality hubs (Breathe/Walk/Yoga/Video/Habits/Daily flow) on `components/ds`.
- Medito-era `listen/*` routes still exist in navigation; `listen` already lands on Explore.
- Native iOS/Android not tested.

## Second pass (15 Oct, 01:16–02:00 IST)

- **Retired from the user path.** Routes still resolve and never crash; they redirect (`navigation/LegacyListenRedirect.tsx`, `makeRedirect`):
  - Habits, Daily flow (composer/add/studio), Reset picker, Routine editor, Journey builder → Home.
  - Explore studio and `listen/*` → reset Explore.
  - Clear your head and Mood journey → "What's on your mind?".
  - Yoga hub and Yoga explore → Desk yoga.
  - Progress no longer shows the old habits block.
- **Rebuilt on `components/ds`:** Breathe hub (`screens/BreathingScreen.tsx`), Desk yoga hub (`components/guided/DeskMoveHub.tsx`, workplace video courses only), and the Walk header and CTA.
- **Onboarding:** the intro and the start gate are now one screen (one tap less before the first reset).
- **Course outcome:** "Day N+1 opens tomorrow morning." under "How do you feel now?".
- **Declutter:**
  - Membership: price → what's included → earbuds → terms, then the plan picker. The public price appears once.
  - Profile membership card: one line.
  - Explore: eyebrow and sub lines removed.
  - Course overview: duplicate "7 days · one a day…" line removed.
  - Progress footnote trimmed.
- **Screenshots:** `scripts/shot-theme-a-routes.mjs` grows the viewport to the real scroll container's height, so `shots/theme-a-route-*-full.png` are true full-page captures. 25 routes; 0 light blocks.

### Self-scores after pass 2 (design judgement)

| Screen | Score |
|---|---|
| Home | 9.2 |
| Welcome (merged) | 9.0 |
| Mind flow | 9.0 |
| Player | 9.0 |
| Moment | 9.0 |
| Course overview / day / action / done | 9.0 |
| Membership | 9.0 |
| Privacy | 9.0 |
| Progress | 8.8 (zero-state still shows an empty streak card under the CTA) |
| Sounds | 8.8 (tile labels sit on photo backgrounds) |
| You | 9.0 |
| Explore | 8.9 (long library by design) |
| Breathe | 9.0 |
| Desk yoga | 9.0 |
| Walk | 8.6 (stats/recent blocks still legacy components) |
| Desk yoga playlist detail and video player | 8.0 (legacy layout, themed) |

## Third pass (15 Oct 2026)
- Progress: empty streak card hidden for new users; one headline + Open Moment. 9.0
- Sounds: labels on bottom scrim, legible over photos. 9.0
- Walk: one quiet stats line + hairline recent list on ds. 9.0
- Desk yoga course detail: ds headline, one Begin/Continue, hairline lessons. 9.0
- Explore 9.0. Unlock copy now derives from `nextOpensLabel` (exact to programs.ts).
- Harsh 25-route review: 0 light blocks; fixed "corporate membership" Welcome Kit copy.
- Open: video player chrome still legacy (8.5).

## Fourth pass: visual review, every shot opened and read (15 Oct 2026)
Fixes (each one re-shot and checked again):
- Routing: `/program/calm-before-meetings` silently fell back to Work Stress Reset (the real id is `-5d`). `resolveProgram` now accepts the slug as well. A test covers all 4 programs (by id and by slug), and all 4 routes were shot.
- Routing: a stale `praani.pendingEntry` (a Welcome Kit link) was replayed when you later opened `/profile/about`. A new deep link now clears it.
- Video player: moved to ds (Atmosphere, eyebrow/title, 24px). The light transport wash is now a dark scrim. The time labels and track were at 0.06 alpha (invisible); now 0.72/0.22. Removed the poster ident that overlapped the scrubber and the promise line that repeated the title.
- Sweep leftovers: 0.06-alpha text in the end overlay, pitch-card arrow and builder hint. White-on-mint text on the legacy Button, the pitch CTA and the 404 button is now #0B1411.
- Copy: the work-email plan (₹1,999) runs until 31 March (FY end, per `membershipPeriod.ts`). Others pay ₹3,999 for 12 months. Earbuds come only with the work-email plan. The value stack, pitch, home strip, Sounds, the Kit gate and the plan names now say exactly this. "Corporate membership" is gone from UI copy (still in the legal policy, flagged for review).
- Declutter: Moment drops its chip row and signature. Explore states the shared "Running low on energy" once. Program days drop subtitles that repeat the title. Breathe shows each duration once, in sentence case. Sounds drops "Loop" ×8. Profile drops the duplicate Guest badge and gets a real privacy icon. Progress hides zero tiles, mood and the footer for new users, plus a one-bar breakdown.
- Spacing: Sounds, Progress and Profile headers get 32–40px top padding. Explore and Sounds use 24px margins.

Scores after the visual pass: Home 9.2, Moment 9.2, Membership 9.1, Program (×4) 9.0, Day done 9.0, Outcome 9.0, Explore 9.0, Breathe 9.0, Desk yoga hub 9.0, Desk course 9.0, Sounds 9.0, Privacy 9.0, Progress 9.0, Profile 9.0, Welcome 9.0, Kit gate 8.8 (legacy type), Video player 8.8 headless (stage is empty without YouTube; empty space below), About/legal 8.8 (long-form text), 404 8.8.

## Colour audit

**Static.** Histogram of every hard-coded hex/rgb/rgba across screens/, components/, moment/, navigation/ and constants/ (excluding ds, earbuds and premiumCss), then scripted remaps to theme tokens (commit 4fcdf7e).
- `#FFF`/`#fff` on icon/colour props: 39 became `#0B1411` (on mint/primary), 35 became `#EEF3EE` (on dark). Includes ActivityIndicators, Switch thumbs, StudioTabOrb, GuidedVideoTransport.
- Mints, creams and teals became accent, accentDeep or text primary. Deep backgrounds became bg, bgAlt, surface or elevated. Warm tones became `#E9C98B`. Reds became `#F2A097`. Cool greys and blues became text tokens or surfaces.
- Special cases: Sound tile art recoloured to forest/mint/gold (no blue, purple or grey tiles). Calendar's 'blue' indicator is now accent. Settings Switch thumb is set explicitly (the web default was teal). CTA text on mint is dark. Purple and `#4ADE80` in BreatheTheme and AppTheme are replaced. Legacy light block in AppTheme is remapped dark. `#000` shadows became `#050A08`. Off-hue rgba values were remapped.
- Not verified: legacy consumers of the AppTheme light block, and some white-to-dark/light choices were made by context heuristics.

**Visual.** Eyeballed 13 inner shots (shots/inner/c-*.png). No stray blue, purple, red, pure white or black seen. Only forest, mint, gold and neutrals.
- Not yet done: the runtime per-route contrast scan. It is still a TODO.
- Not eyeballed: the YouTube video stage, which is empty in headless Chrome.

### Colour audit: runtime scan and final pass (commits cd3d641, 915564b)

`node scripts/scan-colours.mjs` loads 31 routes at 390px. It checks computed text contrast against the nearest opaque background (AA) and flags any computed colour, fill or stroke outside forest/mint/gold/neutral.
- **Off-palette hits:** 0 remain. These were fixed:
  - white tab-orb ring
  - white earbuds art
  - white video-thumb border
  - cream rgba
  - the yoga session's cream atmosphere and white ring fill
  - colour pose illustrations, now tinted mint-mono on web
- **Contrast hits:** 0 real. The one flag is the Breathe countdown numeral (`#0B1411` on the mint sphere). The scanner can't see through the sphere's gradient. I checked it by eye.
- **Text size:** body/caption text is at least 14px. Only 11px uppercase eyebrows remain smaller.
- **Transport/stage:** mint play button, 4px seek track, 48px targets, Inter 14px times.
- **End overlay:** rebuilt on ds (Sphere, display title, Button).
- **Reset players:** the Moment Orb is now the shared ds Sphere.

Shots are in `shots/inner/h-*.png` and `g-27/28/29` (walk states), plus `shots/theme-a-route-*.png`.

Scores (reviewed by eye):

| Screen | Score |
|---|---|
| Breathe detail | 9 |
| Breathe active | 9 |
| Breathe count-in | 9 |
| Walk idle | 9 |
| Walk running | 9 |
| Walk confirm | 9 |
| Walk saved | 9 |
| Walk denied | 9 |
| Sound player | 9 |
| Desk course | 9 |
| Desk player (stage mocked) | 8.5 |
| Video end overlay | 9 |
| Explore | 9 |
| Program intro | 9 |
| Program reset | 9 |
| Explore reset | 9 |
| Yoga course | 9 |
| Yoga journey | 9 |
| Yoga pose | 9 |
| Yoga ready | 9 |
| Yoga count-in | 9 |
| Yoga session | 9 |
| Yoga pose sheet | 9 |
