# Go-live run status — 2026-09-18

**Command:** [go-live-test-command.md](./go-live-test-command.md)  
**Findings:** [findings-log.md](./findings-log.md) § F-029  
**App under test:** `http://localhost:8081` (Expo web)  
**Git:** `fca46d2` + local fixes (OTP/claim home reset, hub URL clear, go-live docs)

---

## Verdict: **SHIP WITH WAIVERS**

Phases 0–3 and 6 completed in browser. Owner waived live OTP send, live Razorpay pay, and full Welcome Kit email-OTP success for this run. Non-Pro claim Back→Home and membership UI exits were verified.

---

## Phase scorecard

| Phase | Gate | Status |
|-------|------|--------|
| 0 Environment | Widgets distinct, functions live, build up | **Pass** (LIVE Razorpay noted) |
| 1 First 90s | Skip → Home; exits work | **Pass** |
| 2 Libraries | Open + leave; no hard stuck | **Pass with notes** |
| 3 Auth OTP UI | Back never traps | **Pass after fix** (F-029a) |
| 4 Money | Pay / abandon / Pro | **Waived by owner** (UI only; no live charge) |
| 5 Welcome Kit | Email OTP + success Back Home | **Waived by owner** (non-Pro Back Home Pass) |
| 6 Deep links / PWA / legal | Links + NotFound | **Pass with notes** |
| 7 Ship decision | SHIP / waivers / NO-GO | **SHIP WITH WAIVERS** |

---

## Waivers (owner accepted 2026-09-18)

| ID | Item | Owner | Expiry / follow-up |
|----|------|-------|--------------------|
| W1 | Full mobile OTP send + verify + sign-out/sign-in restore | Deferred | Before next prod push that touches auth |
| W2 | Live/test Razorpay end-to-end pay + receipt | Deferred | Before next prod push that touches billing |
| W3 | Corporate Pro Welcome Kit email OTP + shipping submit + success Back Home | Deferred | Before marketing Welcome Kit / corporate push |

---

## Fixes applied this run

1. OTP Sign-in Back stuck → `resetToMainHome` + a11y Go back  
2. Web URL snap-back on home reset → clear any path to `/`  
3. Hub “Back to home” left deep URL → `navigateToMain` also clears path to `/`  
4. Claim Back Home (prior) verified Pass for non-Pro gate  

---

## Open non-blocking

- F-029c Sign-in OTP copy slightly over-explains (P2)  
- F-029d Session Close a11y snapshot gaps (P3)  
- F-029e Local `.env` uses LIVE Razorpay key — keep awareness for accidental charges  

---

## Recommendation block

```text
Build/SHA: fca46d2 + local nav/claim/OTP fixes (uncommitted at run time)
Phases signed: 0–3 Pass, 4–5 Waived, 6 Pass, 7 SHIP WITH WAIVERS
Blockers open: 0 (F-029a fixed)
Majors open: hub URL mitigated; copy P2 remains
Waivers: W1 OTP E2E, W2 Razorpay E2E, W3 Claim email E2E — owner deferred
Recommendation: SHIP WITH WAIVERS
Signed by: Cursor QA agent (browser) + owner waiver
Date: 2026-09-18
```
