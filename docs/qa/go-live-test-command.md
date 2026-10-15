# Praani Go-Live Test Command

**Audience:** Human QA squad or AI test agent  
**Owner:** QA Lead / Release Gate  
**Product:** Praani Wellness (`wellness-main`) — Expo web PWA  
**Copy source of truth:** `constants/ProductCopy.ts`  
**Companion checklists:** [launch-test-checklist.md](./launch-test-checklist.md) · [phase-1-smoke-checklist.md](./phase-1-smoke-checklist.md) · [media-stop-matrix.md](./media-stop-matrix.md) · [risk-register.md](./risk-register.md)

---

## Mission

Prove a **non-technical first-time user cannot get stuck**, that the product still feels **premium and calm**, and that money / membership / claim / session paths cannot strand or double-charge.

This is **not** “does the happy path work when used carefully.”  
This **is** “can every screen and process be exited in one clear tap, and does the wording still feel premium?”

**Primary surface:** Web — Chrome desktop + Android Chrome.  
**Also:** iOS Safari spot-check (install, OTP, keyboard).

**Hard rule:** Every screen and multi-step process must have a clear **way out** (Back / Cancel / Close / Done / Home) that lands somewhere sensible within **one tap**. If the user must refresh the browser to escape → **Blocker**.

---

## How to launch (start here)

1. Lock build URL + commit SHA + env (staging vs prod).
2. Open [findings-log.md](./findings-log.md) for this release.
3. Run phases **in order**. Do not skip to Phase 6 until Phase 1–2 are green.
4. Stop and escalate on first **Blocker** in Phases 3–5 (auth / money / claim).
5. End with a written **SHIP / SHIP WITH WAIVERS / NO-GO**.

### Paste this to an AI agent

```text
Execute docs/qa/go-live-test-command.md for Praani (wellness-main).
Work ONE phase at a time. For each case: steps, expected, actual, severity, evidence.
Prefer real browser on the staging/production URL. Do not Pass a phase if any Stuck/Exit audit fails.
Hunt specifically: over-explaining copy, Back that no-ops, claim URL snap-back to /membership/headphones,
OTP auto-send/auto-verify, session audio leak, overlay stacks with no dismiss.
Stop and escalate on first Blocker in Phases 3–5.
After each phase: Pass / Fail / Pass with waivers.
Maintain docs/qa/findings-log.md.
```

---

## Personas

| ID | Persona | How to create |
|----|---------|----------------|
| P0 | Fresh guest (skipped name/OTP) | Clear site data → Get started → Skip → Skip for now |
| P1 | Phone-verified, not Pro | Complete mobile OTP, no payment |
| P2 | Corporate Pro (in window) | Pay corporate plan |
| P3 | Public Pro | Pay public plan |
| P4 | Pro + Welcome Kit claimed | P2 after successful claim |
| P5 | Signed-out returning member | Sign out → Sign in with same mobile |
| P6 | Broken Pro session | Session Recovery UI / broken token |
| P7 | Offline / flaky network | DevTools offline + throttle |

---

## Global audits (apply on every screen)

### A. Stuck / exit (non-negotiable)

1. Can I leave without completing the happy path?
2. Does Back / Close / X / “Back to Home” actually change the screen?
3. After success, am I on a useful place (usually Home), not a dead end?
4. Refresh mid-flow → recover gracefully or orphan blank?
5. Second path (paywall, claim, OTP) without undismissable overlay stack?

### B. Premium UX / wording (non-techy, high priority)

**Fail if:**
- Over-explaining (magic link / widget / JWT / “securely processing…”)
- Button text restated in body copy
- Two body paragraphs where one line would do
- Anxious reassurance (“Don’t worry…”)
- Tech/internal words visible to users (captcha, token, webhook, test plan)
- Competing CTAs with equal weight
- First viewport clutter fighting the brand

**Pass bar:** calm, short, confident studio feel — not SaaS essay or Google Form.

Voice rules (from ProductCopy): one body line · verb CTAs · no mechanism talk · numbers over adjectives · no reassurance padding.

### C. Navigation

- Deep link → intended screen (after onboarding gate opens Main)
- Tabs reachable after stack pushes
- Gesture-locked sessions still have in-UI exit
- Web URL matches reality (claim success must clear `/membership/headphones`)

### D. AI-builder blind spots (hunt deliberately)

Keyboard covering CTAs · double-submit · double OTP · audio/timer after Leave · banners stacked · empty state with no CTA · bad deep-link ID → blank · sign-out leaving Pro feel · legal links broken · crisis/health disclaimer missing on video.

---

## Severity

| Severity | Definition | Live? |
|----------|------------|-------|
| **Blocker (P0)** | Stuck screen; cannot exit; pay/claim/auth wrong; double charge; Pro not granted after pay; ghost media | **No** |
| **Major (P1)** | Wrong destination; premium wording broken on money/claim; overlay trap; deep link blank | Usually **No** |
| **Minor (P2)** | Copy long; secondary nav odd | Fix soon / waive |
| **Polish (P3)** | Spacing, microcopy taste | Does not hold live alone |

Map to program severity in [README.md](./README.md): Blocker→P0, Major→P1, Minor→P2, Polish→P3.

---

# PHASE 0 — Environment & release setup

**Exit:** environments known, builds identified

- [ ] Record build URL, commit SHA, env
- [ ] Confirm paywall / `EXPO_PUBLIC_BILLING_DISABLED` intent
- [ ] MSG91 mobile widget IDs live (not placeholders)
- [ ] MSG91 **claim email** widget IDs live and **separate** from mobile
- [ ] Razorpay key mode matches intent (test vs live)
- [ ] Edge functions deployed: `member-auth`, `create-razorpay-order`, `verify-razorpay-payment`, `razorpay-webhook`, `verify-org-email`, `submit-welcome-kit-claim`, `capture-onboarding-lead`, `get-payment-receipt`, `log-client-error`
- [ ] Devices ready: Chrome desktop, Chrome Android, Safari iOS (spot)
- [ ] Findings log opened for this SHA

**Do not proceed if** wrong Supabase project or claim-email widget == mobile widget.

Also tick deploy items in [launch-test-checklist.md](./launch-test-checklist.md).

---

# PHASE 1 — First 90 seconds (premium + no trap)

**Personas:** P0 · **Exit:** guest enters studio; every early screen has exit

### 1.1 Onboarding
- [ ] Splash → goal → name/mobile → Skip paths work
- [ ] Wording short and premium (not apologetic essay)
- [ ] Skip for now → **Home**, not claim/membership by accident
- [ ] Soft lead (name+mobile then skip) → `onboarding_leads` row if expected

### 1.2 Home first viewport
- [ ] Brand readable; not a dashboard dump
- [ ] ≤2 competing strips (verify / membership / install / offline); each dismissible or one clear action

### 1.3 Escape hatch sweep (guest)
Open then exit each; ≤1 clear exit to Home/hub:
- [ ] Daily flow Start / Customize
- [ ] Mood / Check-in
- [ ] Yoga / Breathe / Listen / Habits / Walk (FAB) / Video / Clear head / Explore

**Fail examples:** Skip lands on claim; Back no-ops; cannot skip onboarding.

---

# PHASE 2 — Practice libraries (content + media stop)

**Personas:** P0 then P1/P2 · **Exit:** content opens; sessions stop cleanly; gating correct

For each modality: open hub → one item → start → **leave mid-session** → audio/timers **stop** ([media-stop-matrix.md](./media-stop-matrix.md)).

| Area | Checks | Pass |
|------|--------|------|
| Yoga | Explore, course/journey, GuidedSession exit, Pro builder gate | [ ] |
| Breathe | Technique → session; UI exit despite gesture lock | [ ] |
| Listen / Sound | Pack/track/player; Sound tab vs `/sound` | [ ] |
| Habits | Add, insights, empty state | [ ] |
| Walk | Session; permission denial has way out | [ ] |
| Video | Player + crisis/health disclaimer | [ ] |
| Clear head | Hub → abandon/complete | [ ] |
| Daily flow / composer | Add session, cancel mid-edit | [ ] |

**Gating:** paywall ON → free allowlist + dismissible paywall; paywall OFF → no false locks.

**Fail examples:** Leave session, audio keeps playing; locked content with no CTA; bad ID deep link blank with no Home path.

---

# PHASE 3 — Identity, OTP, session recovery

**Personas:** P0→P1, P5, P6 · **Exit:** mobile OTP trustworthy; claim-email OTP untouched

### 3.1 Mobile OTP
- [ ] Signup / Sign-in / Payment-gate from `OtpVerifyScreen`
- [ ] Wrong OTP → resend cooldown → correct OTP
- [ ] No auto-send without tap; no auto-verify on digit count — wait for Verify
- [ ] Refresh mid-OTP recovers via Sign in (screen is not deep-linked)
- [ ] Copy never says “confirmation link” for SMS

### 3.2 Sign-out / sign-in
- [ ] Sign out → onboarding welcome (not half-Pro Home)
- [ ] Sign in restores Pro for paid user

### 3.3 Session recovery
- [ ] Re-OTP vs continue guest both usable
- [ ] Guest dismiss does not leave zombie Pro claim/checkout that fails silently

**Fail examples:** OTP auto-fires; captcha with no recovery; sign-out leaves Pro UI.

---

# PHASE 4 — Money path (membership / Razorpay)

**Personas:** P1→P2/P3 · **Exit:** pay once; Pro unlocks; receipt works; abandon safe  
**Any Blocker here = NO-GO**

### 4.1 Entry points
- [ ] Paywall sheet, Profile join, locked CTA, home strip, `/membership`

### 4.2 KitJoin UX
- [ ] Corporate vs Public pricing correct
- [ ] Details validation, keyboard, legal accept
- [ ] Premium short copy; Welcome Kit naming consistent (not “gift” / internal “headphones” in user success unless intended)
- [ ] Back each step — no trap

### 4.3 Payment
- [ ] Success: order → Razorpay → verify → Pro
- [ ] Abandon Razorpay → clear app state (not “Opening…” forever)
- [ ] Network drop after pay before verify → entitlement via webhook or clear “Check membership” recovery ([risk-register](./risk-register.md) R-008)
- [ ] Double-click Pay does not panic / double-charge UX
- [ ] Receipt download works

### 4.4 Post-pay
- [ ] Corporate → clear path to Welcome Kit claim
- [ ] Public → no false claim pressure
- [ ] Home shows member without hard refresh

---

# PHASE 5 — Welcome Kit claim (org email OTP + shipping)

**Personas:** P2, P4, non-Pro · **Exit:** claim once; always exit to Home; mobile OTP untouched  
**Any Blocker here = NO-GO**

### 5.1 Gates
- [ ] Non-Pro `/membership/headphones` → pay-first → membership; **Back → Home**
- [ ] Pro: email → **Send OTP** (no auto-send) → OTP → **Verify click** (no auto-verify)
- [ ] Already claimed → status + **Back to Home**

### 5.2 Claim email OTP (widget must stay separate from mobile)
- [ ] OTP arrives; captcha/token failure has human recovery
- [ ] Validation messages short and premium
- [ ] Mobile MSG91 session undisturbed

### 5.3 Shipping + success exit
- [ ] Address required fields + validation
- [ ] Success ETA copy short
- [ ] **Back / Back to Home → Home URL `/`** — does **not** snap back to claim
- [ ] Browser Back after success does not reopen fake unclaimed loop

### 5.4 Legacy
- [ ] `/membership/verify-email` bad/missing token → error + Continue, not blank

---

# PHASE 6 — Deep links, PWA, overlays, legal, chaos

### 6.1 Deep links (logged out / mid-onboarding / in-studio)
- [ ] `/` `/stats` `/profile` `/membership` `/membership/headphones` `/join`
- [ ] `/breathe` `/yoga` `/listen` `/sound` `/walk` `/habits` `/video` `/clear-head`
- [ ] `/legal/terms` (+ privacy, refund, shipping, health)
- [ ] Legacy `/settings` `/listen` `/about`
- Expect: correct screen after gate, or safe Home — **never infinite blank**

### 6.2 PWA / install
- [ ] `/join`, Home install card, Profile install, iOS A2HS
- [ ] Update + offline banners dismissible; don’t block claim/pay

### 6.3 Overlay stack chaos
- [ ] Offline + Paywall + SessionRecovery + Install → dismiss to usable Home

### 6.4 Legal / trust
- [ ] Legal links open real docs; KitJoin terms required; health/crisis where required

### 6.5 Errors / NotFound
- [ ] Recoverable crash path → `app_error_logs` (if exercised)
- [ ] Unknown path `*` → Oops + way home

---

# PHASE 7 — Cross-device + ship decision

### Minimum matrix

| Flow | Desktop Chrome | Android Chrome | iOS Safari |
|------|----------------|----------------|-----------|
| Onboard skip → Home | [ ] | [ ] | [ ] |
| Mobile OTP | [ ] | [ ] | [ ] |
| Pay (test or live-intent) | [ ] | [ ] | best-effort |
| Claim email OTP + Back Home | [ ] | [ ] | [ ] |
| Session leave / audio stop | [ ] | [ ] | [ ] |
| Install / A2HS | — | [ ] | [ ] |

### Regression smoke (~30–40 min)
Phase 1 + one practice leave + OTP sign-in + KitJoin abandon + claim Back Home + sign-out.

### Go-live recommendation (mandatory)

```text
Build/SHA:
Phases signed (0–7):
Blockers open:
Majors open:
Waivers (owner + expiry):
Recommendation: SHIP | SHIP WITH WAIVERS | NO-GO
Signed by:
Date:
```

**Automatic NO-GO:** ghost audio; stuck claim/pay/OTP; Back no-op on money/claim; Pro not granted after captured payment; sign-out leaves Pro; claim success snap-back to headphones URL.

---

## Team split (optional human squad)

| Role | Owns |
|------|------|
| Tester A — Guest & Home | Phases 1–2 |
| Tester B — Auth & Session | Phase 3 |
| Tester C — Money | Phase 4 |
| Tester D — Claim & shipping | Phase 5 |
| Tester E — Links / PWA / chaos | Phase 6 |
| Lead | Severity, waivers, final SHIP/NO-GO |

---

## Related

- Program overview: [README.md](./README.md)
- Agent paste prompts: [agent-prompts.md](./agent-prompts.md)
- Release review R1–R7: [release-review/README.md](./release-review/README.md)
