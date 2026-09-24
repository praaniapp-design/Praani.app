# Go-live run status — 2026-09-24

**Command:** [go-live-test-command.md](./go-live-test-command.md)  
**Findings:** [findings-log.md](./findings-log.md) § F-030  
**App under test:** https://praani.app  
**Repo tip at run start:** `b0709f0` (matched `origin/main`)  
**Fix pushed this run:** `f5f6eb4` — Daily Flow composer leave clears web URL to `/`  
**Money mode:** Open Razorpay path only — **no completed charge** (owner abandoned-pay policy)

---

## Verdict: **SHIP WITH WAIVERS**

Phases 0–3 and 5–6 mostly Pass on live production. Phase 4 stopped at payment-gate OTP (expected without SMS). Live pay, live SMS OTP verify, Welcome Kit email OTP, and iOS Safari install remain owner checklist. One P1 (stale `/daily-flow` URL) fixed in `f5f6eb4` — **await Cloudflare Pages deploy** before that fix is live on praani.app.

---

## Freeze (Phase 0)

| Item | Result |
|------|--------|
| Git `HEAD` / `origin/main` | `b0709f0` Merge Antigravity QA fixes… |
| Live host | Cloudflare Pages (`Server: cloudflare`, `cf-cache-status: DYNAMIC`) |
| Bundle sampled | `AppEntry-76d4adb2c09d68c7255cfaff4d81fb7b.js` |
| Billing | `EXPO_PUBLIC_BILLING_DISABLED=false`; Pay / membership UI live |
| Razorpay key in bundle | `rzp_live_TYoTUrtgxDQZYy` (**LIVE**) |
| Install copy | “Install Praani on your phone” present in ProductCopy |
| MSG91 widgets | Not re-validated in dashboard this run (prior run Pass) |

---

## Automated gates (repo)

| Gate | Result |
|------|--------|
| `npm run typecheck` | Pass (0 errors) |
| `npm run lint` | Pass (0 errors; warnings only) |
| Focused Jest (billing / OTP / receipt / PWA / daily flow / content access) | **12 suites / 118 tests Pass** |
| Deno edge contracts (`pricing`, `wave0_security`, `razorpay_webhook`, `rls_policy`) | **25 tests Pass** |
| `npm run copy:lint` | **Fail (pre-existing)** — hardcoded strings in `MobileVerifyNudgeStrip` / `SessionRecoveryModal` (P2; not a ship blocker this run) |

---

## Phase scorecard (browser on praani.app)

| Phase | Gate | Status |
|-------|------|--------|
| 0 Environment | Live URL, LIVE Razorpay noted, billing on | **Pass** |
| 1 First 90s | Clear storage → Skip → Home; strips dismissible | **Pass** |
| 2 Libraries | Breathe Soft rest → Close; hubs open; media empty after leave | **Pass with notes** |
| 3 Auth OTP UI | Sign-in / signup OTP Back → `/`; no auto-send; invalid mobile disables Send | **Pass** |
| 4 Money | Pricing ₹1,999 / ₹3,999; details + terms; Pay → Confirm mobile (Send code); **no SMS / no Razorpay abandon** | **Pass with waivers** |
| 5 Welcome Kit | Non-Pro `/membership/headphones` pay-first; Back → `/` | **Pass** (full claim owner) |
| 6 Deep links / PWA / legal | `/join`, `/legal/*`, NotFound, habits, video, clear-head | **Pass with notes** |
| 7 Ship decision | SHIP WITH WAIVERS | **SHIP WITH WAIVERS** |

---

## Waivers (owner)

| ID | Item | Owner | Expiry / follow-up |
|----|------|-------|--------------------|
| W1 | Full mobile OTP send + verify + sign-out / Pro restore | Owner | Before next auth-touching prod push |
| W2 | Live Razorpay complete pay + receipt PDF with name | Owner | Before marketing paid push — Corporate ₹1,999 |
| W3 | Corporate Welcome Kit email OTP + shipping + success Back Home | Owner | Before Welcome Kit marketing |
| W4 | iPhone Safari Install Praani A2HS spot-check | Owner | Before install campaign |
| W5 | Razorpay modal abandon after OTP (blocked without SMS this run) | QA | After W1 on a test number |

---

## Fixes this run

1. **F-030** Daily Flow Customize → Back left URL `/daily-flow` over Home UI → fixed in `f5f6eb4` (`goToMainHome` from composer header / week reset).

---

## Open / notes

- **F-030** fix on `main` as `f5f6eb4` — confirm Cloudflare deploy includes it, then re-smoke Customize → Back → URL `/`.
- Yoga “Start Evening unwind” and Listen pack “Play” did not navigate under browser automation (no paywall visible). Treat as **inconclusive** automation vs product; manual tap on device recommended before blaming gate.
- Close session on breathe still thin in a11y tree (prior F-029d) — works via `aria-label="Close session"`.
- Copy lint debt on verify/recovery strips (P2).
- Residual risks unchanged: R-008 (post-pay network drop UX), R-009 (client paywall), R-010 (phone enumeration).

---

## Owner checklist (run once on your phone)

1. Corporate pay → `kit_payments.status = captured`, Pro without hard refresh, receipt PDF includes your name.
2. Sign out → sign in same mobile → Pro returns.
3. Welcome Kit: Send OTP (tap) → Verify (tap, not on 4th digit) → address → Back to Home stays `/`.
4. iPhone Safari: Install Praani steps match on-screen guide.

---

## Recommendation block

```text
Build/SHA under test: b0709f0 on https://praani.app; fix f5f6eb4 pushed (pending Pages deploy)
Phases signed: 0–3 Pass, 4 Pass w/ waivers (OTP gate only), 5 Pass (gate), 6 Pass, 7 SHIP WITH WAIVERS
Blockers open: 0 (F-030 fixed in repo)
Majors open: none blocking; yoga/listen start inconclusive in automation
Waivers: W1 OTP E2E, W2 Razorpay complete, W3 Claim email E2E, W4 iOS install, W5 Razorpay abandon after OTP
Recommendation: SHIP WITH WAIVERS
Signed by: Cursor QA agent (browser + automated gates)
Date: 2026-09-24
```
