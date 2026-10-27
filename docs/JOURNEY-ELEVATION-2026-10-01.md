# Journey elevation — first-time desk worker (2026-10-01)

**Branch:** `preview/journey-elevate` @ `b76a9e0`  
**Remote only:** `bb109098/Praani-from-wellness` — never `wellness` / live praani.app  
**Base:** `preview/profile-you-premium` (incl. welcome-premium + Walk contrast `e3fd298` + pm-to-100)  
**Merged in:** `preview/meditation-video-premium` · `preview/yoga-session-premium`  
**Hard locks held:** Home = old Wednesday Open / Daily Flow studio (NO Moment sphere on Home) · green center FAB → Moment · Walk on Home chips/cards · Corporate free Praani earbuds (earbuds) — never [banned wording]/[banned wording] · OUT: Listen→R2 swap · Razorpay live keys (price UI OK; no dead checkout)

**Local Expo:** `http://127.0.0.1:8082`  
**Shareable tunnel:** `https://oecd-breath-abu-determining.trycloudflare.com`  
**Tunnel restart:** `bash scripts/restart-preview-tunnel.sh` → `cat /tmp/praani-8082-tunnel.url`

---

## Momentum matching checklist (Moment sphere bar)

| Craft axis | Bar (from breathe / Moment sphere) | Do / don't |
| --- | --- | --- |
| Typography | Fraunces for display titles; Inter for UI; Numeric Inter for metrics; letter-spacing −0.3…−0.6 on titles | No default system bold stacks; no flat Expo heading sizes |
| Motion weight | Soft fade + spring (damping ~12–16); guide crossfade ~280ms; soft-done scale 0.96→1 | No snappy Material pops; no zero-motion hard cuts on finish |
| Color atmosphere | Deep forest `#1A2B25`, cream `#FFF8EF` / canvas `#FFFBF6`, leaf primary `#2E5E4E`, soft washes | No flat grey Expo cards without wash/border craft |
| CTA hierarchy | One primary pill (cream-on-forest or forest-on-cream); secondary underline/ghost | Never two equal primaries; no “Join now” hard auto after Moment |
| Empty / error soft states | Quiet title + body + one soft action; forest wash, not warning yellow | No Paper spinner-only voids; no red/amber alarm for offline |
| Outdoor Walk contrast | Live chrome / silhouette on white → `#1A2B25` (commits `b623a45` / `e3fd298`) | Do not lighten Walk chrome outdoors |
| No flat Expo look | Atmosphere, orb weight, glass borders, inset highlights | Avoid default ActivityIndicator-as-page, harsh segment bars without card craft |

---

## Priority legend

- **P0** — blocks paid conviction / first 90s understanding  
- **P1** — craft parity with Moment sphere  
- **P2** — nice-to-have polish  

Severity on issues: **BLOCK** / **HIGH** / **MED**

---

## 1. Cold open / Welcome atmosphere

**Feel:** Quiet forest room. Weight before words. App promise lands in one breath — desk-day reset, not a catalogue.

**Current:** `preview/welcome-premium` (`c6c52f7`) — Welcome gate Continuity craft. Files: onboarding / join / welcome surfaces under `screens/Onboarding`, `components/onboarding`, `constants/ProductCopy.ts` (onboarding + paywall voice).

**Issues:**
- MED — Gate copy can still feel form-first if guest skips too fast (first paint must carry Atmosphere, not fields).
- MED — Loading path still uses Paper `ActivityIndicator` in places (`components/LoadingScreen.tsx`) — Expo-default flash risk.

**Elevation:**
- Keep welcome-premium craft; ensure cold open never flashes white Paper spinner (elevate LoadingScreen → canvas + forest soft pulse).
- Promise line stays: *One Moment for right now.* / desk-day Moments · free Praani earbuds voice only.

**Priority:** P0 (first paint) · Loading soft state P1

---

## 2. Start gate

**Feel:** Low hesitation. Enter studio without a lecture. Membership is invited later, soft.

**Current:** Onboarding / join gates from prod-ready + welcome-premium. `ProductCopy.onboarding` + membership soft strips.

**Issues:**
- HIGH — Any hard paywall before first Moment kills conviction (must stay soft / skippable).
- MED — OTP / MSG91 not production — guest path must stay honest.

**Elevation:**
- Hold soft gate; never auto-hard membership before Soft Done → Home.
- Razorpay-disabled honesty: price UI OK; no dead checkout CTAs that pretend live pay.

**Priority:** P0

---

## 3. Auth / guest

**Feel:** Guest is first-class. Sign-in is recovery, not a wall.

**Current:** Guest strips + mobile verify nudge (`MembershipGuestStrip`, `MobileVerifyNudgeStrip`). Billing can be explicitly disabled via `EXPO_PUBLIC_BILLING_DISABLED`.

**Issues:**
- HIGH — Guest empty Progress / Habits feel like unfinished Expo scaffolds (flat empty cards).
- MED — Offline banner uses warning yellow (`components/OfflineBanner.tsx`) — breaks atmosphere.

**Elevation:**
- Soften offline + empty guest Progress (this wave).
- Keep verify nudge quiet under Daily Flow.

**Priority:** P0 empty Progress · P1 offline

---

## 4. Home (Daily Flow / Wednesday Open) — first 90s

**Feel:** “Today’s plan supports the day. Need ~90 sec now? Green Moment.” Walk visible on Home chips/cards. **No sphere on Home.**

**Current:** `screens/Home/concepts/HomeConceptStudio.tsx` + `components/home/studio/StudioTodayBlock.tsx` + `FirstOpenCoachHint` + `HomeStudioTheme.copy.dailyFlowHelper`. Sphere only via FAB → `/moment`.

**Issues:**
- HIGH (mitigated) — First-open dual path confusion (Daily Flow vs Moment) — coach hint exists; keep it premium-typed.
- MED — Helper/chip hierarchy can still read catalogue-ish if chips dominate CTA.
- BLOCK if sphere regresses onto Home — **locked out**.

**Elevation (this wave):**
- FirstOpenCoachHint title → Fraunces display weight; body stays Inter.
- Do **not** add Moment sphere to Home.
- Keep Walk on Home modality / Daily Flow chips.

**Priority:** P0 clarity · P1 type craft

---

## 5. Dock: Moment (center green) · Home · Sounds · Progress · You

**Feel:** Raised forest orb is the hero action. Side tabs quiet. Labels: Home · Sounds · Moment · Progress · You.

**Current:** `StudioBottomPanel` → `StudioTabBarView` + `MomentCenterButton` / `StudioTabOrb` (`MOMENT_TAB_ORB_COLORS`). Walk **not** center.

**Issues:**
- MED — Inactive labels / center label weight slightly flat vs orb craft.
- MED — Icon well wash on/off could feel more Moment-continuous.

**Elevation (this wave):**
- Center “Moment” label → semiBold + slight tracking; active side labels weight bump.
- Hold FAB a11y: ~90 sec desk reset.

**Priority:** P1

---

## 6. Moment sphere → time-based pick → session

**Feel:** Dark atmosphere, orb weight, time-based pick, Yes → breathe / desk / walk / clear / exit / Soft Listening. Guide steps finishable under ~2–3 min.

**Current:** `moment/screens/MomentHomeScreen.tsx` + `MomentSessionScreen.tsx` + `moment/content/sessions.ts` (pm-to-100 finishable packs). Soft Listening captions + ambient Asset URI.

**Issues:**
- MED — Soft Listening autoplay blocks on web — captions + Try again (held).
- P2 — Desk stills intentionally off (`SHOW_POSE_IMAGES = false`).

**Elevation:**
- Hold sphere craft as the bar; other surfaces match *toward* it, not copy-paste dark mode onto Home.
- Soft Done micro-motion already on finish (pm-to-100).

**Priority:** P0 held · P1 Soft Done continuity (next stage)

---

## 7. Soft Done → membership invite (soft, not auto-hard)

**Feel:** Quiet completion. Check + Fraunces title. Primary returns Home; secondary Another Moment. Membership invite lands **after** Done — soft sheet, dismissible, free Praani earbuds voice.

**Current:** Soft done overlay in `MomentSessionScreen`; `queueFirstCompletion` / `markFirstCompletionDeferred` → `BillingPaywallProvider` first-complete Modal + `ProductCopy.paywall.firstComplete*`.

**Issues:**
- HIGH — First-complete Modal still light “exhaustedCard” chrome — less Moment than Soft Done darkness (craft debt).
- MED — Soft Done “Done” undersells Home return; continuity whisper missing on overlay.
- BLOCK if invite auto-opens membership checkout / hard paywall — **must stay soft**.

**Elevation (this wave):**
- Soft Done: whisper line + primary label “Back to Home”.
- First-complete Modal: forest eyebrow, Fraunces title, kit line wash, softer dismiss — still Not now / See membership (prices only; no live Razorpay).

**Priority:** P0 invite softness · P1 craft continuity

---

## 8. Progress tab

**Feel:** Proof the desk day is accumulating — streak weight, quiet bars, soft empty that points to green Moment (not a dead Stats void).

**Current:** `screens/Stats/index.tsx` — functional streak / range / modality bars / mood / habits. Light cards, glass borders. Empty foot hint only.

**Issues:**
- HIGH — Guest empty Progress feels flat Expo (zero atmosphere, no Moment CTA).
- MED — Title-only header; no journey voice under “Progress”.
- MED — Empty mood/habits blocks are utilitarian.

**Elevation (this wave):**
- Eyebrow + soft subtitle; empty hero with Moment CTA; softer empties; hero wash.
- Do not invent fake stats.

**Priority:** P0 empty conviction · P1 craft parity

---

## 9. You / Profile + membership pitch

**Feel:** Identity quiet; membership pitch premium — Corporate ₹1,999 + free Praani earbuds (earbuds) vs Public ₹3,999. No [banned wording] / [banned wording] language.

**Current:** `preview/profile-you-premium` (`a1d0f81`) — `MembershipPitchCard`, `ProfileIdentityCard`, `screens/Profile/index.tsx`.

**Issues:**
- MED — Checkout must stay honest when Razorpay keys absent (price UI OK).
- P2 — Claim Welcome Kit flows need Bala fulfillment ops.

**Elevation:**
- Hold profile-you-premium; no regression. Pitch copy already free Praani earbuds.

**Priority:** P0 hold · P1 honesty on dead checkout

---

## 10. Secondary: meditation video · yoga session · Walk fullscreen

**Feel:** Same Moment chrome — cinematic wash (meditate), outdoor-readable transport (yoga/walk), `#1A2B25` silhouette outdoors.

**Current:**
- Meditation: `preview/meditation-video-premium` (`67268a0`…) — `GuidedVideoPlayerScreen`, `GuidedVideoStage`
- Yoga: `preview/yoga-session-premium` (`c8d051e`) — session chrome + outdoor
- Walk: contrast fixes `b623a45` / `e3fd298`

**Issues:**
- MED — Players can still feel “library default” on load skeletons (P2).
- BLOCK if Walk contrast regresses.

**Elevation:**
- Merged into journey-elevate; do not touch Walk contrast tokens; optional load soft-states later (P2).

**Priority:** P0 hold Walk · P1 already shipped on merge

---

## Prioritized backlog

### P0
1. Progress empty → Moment CTA + journey voice (**ship this wave**)
2. Soft Done → soft invite continuity craft (**ship this wave**)
3. Home first-90s coach type clarity (**ship this wave**) — no sphere on Home
4. Hold locks: Home studio · FAB Moment · Walk Home · Kit copy · no live Razorpay dead checkout

### P1
1. Dock label / wash polish (**ship this wave**)
2. Offline + Loading soft states (**ship this wave**)
3. First-complete Modal Moment chrome (**ship this wave**)
4. MembershipGuestStrip micro craft (**ship this wave**)

### P2
1. Progress mood chart atmosphere
2. Meditation/yoga load skeletons
3. Desk stills (CEO lock off)
4. Soft Listening deeper audio (OUT: Listen R2)

---

## This wave — elevations shipped

1. **Progress empty → Moment CTA** — forest empty hero + Fraunces title + “Open Moment” (`screens/Stats/index.tsx`)
2. **Soft Done continuity** — whisper line + “Back to Home”; first-complete Modal with eyebrow / kit chip / fade (`MomentSessionScreen`, `BillingPaywallProvider`, copy)
3. **Home first-90s** — FirstOpenCoachHint Fraunces title + moved **above** Daily Flow so dual path is in first viewport (no sphere on Home)
4. **Dock polish** — Moment label semiBold; active icon well hairline accent
5. **Soft states** — OfflineBanner forest cream (not warning yellow); LoadingScreen canvas + forest spinner

Also merged: welcome-premium + Walk contrast · meditation-video-premium · yoga-session-premium · profile-you-premium · pm-to-100.

**Shots:** `shots/journey-01-home.png` · `journey-02-progress.png` · `journey-03-moment-sphere.png` · `journey-04-you-profile.png` · `journey-05-dock.png`

---

## Preview

**Expo:** `http://127.0.0.1:8082` (HTTP 200)  
**Tunnel:** `https://oecd-breath-abu-determining.trycloudflare.com`

```bash
cd /workspace/repos/praani-from-wellness
bash scripts/restart-preview-tunnel.sh
cat /tmp/praani-8082-tunnel.url
```

**Shots:** `shots/journey-*.png` when captured.

---

## Known flow issues (walk notes)

1. **Home length** — After Daily Flow, mood + modality carousel still push Walk chip / secondary rails below fold on short viewports; Walk is on Today's plan chips (visible in journey-01).
2. **Soft Listening autoplay** — Web may block ambient; captions + Try again held (not elevated this wave).
3. **Razorpay** — Price UI on Profile/You OK; live checkout intentionally off (Bala keys). See-membership must not dead-end as fake pay.
4. **Sounds tab** — Still in dock (Home · Sounds · Moment · Progress · You). Founder brief sometimes omits Sounds — leave as-is (not a lock).
5. **Guest Progress zeros** — Empty hero elevates conviction; streak card still shows 0 (honest, muted when empty).
6. **Tunnel DNS from box** — `trycloudflare.com` may not resolve inside the agent box; external eye URL still registered (cloudflared QUIC connected).

