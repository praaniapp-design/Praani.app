# Phase 1 production release check — 2026-09-27

**App:** https://praani.app  
**Scope:** Final Phase 1 validation. Phase 2 was not started.

## Verdict: **NO-GO**

No P0 or P1 product defect was observed in the checks that ran. The required Razorpay open-and-abandon test was not performed, because Pay stops at mobile OTP and no owner test number was supplied. No SMS was sent and no payment was completed. Owner real-money, claim, and iPhone checks are still open.

Phase 2 is not safe to begin.

## Repository

| Item | Value |
|------|--------|
| HEAD at validation | `0ea5d40c8092f5bec1d9917237f50f4163d4f67c` |
| origin/main at validation | `0ea5d40c8092f5bec1d9917237f50f4163d4f67c` |
| Working tree at validation | Dirty. Phase 1 frontend, Edge Functions, migration, and studio updates were uncommitted, then committed after this check. |
| Phase 1 committed | Yes, in the commit that adds this status note. |
| Production bundle | `AppEntry-57ce87721dc15116af3f0af5f986aa2c.js` |
| Production vs git | Cloudflare is not serving `origin/main`. The live bundle contains the Phase 1 checkout strings (`Confirming your payment`, `praani.checkout.idempotency`, `reconcile-membership-payment`, ₹1,999 / ₹3,999). This validation did not change frontend code and did not redeploy. |

## Automated tests

| Test | Result |
|------|--------|
| TypeScript | PASS (`tsc --noEmit`) |
| ESLint | FAIL — 12 errors, 470 warnings. 8 are `react-hooks/rules-of-hooks` in `screens/KitJoinScreen.tsx` (parser treats a generic `useState` as JSX; hooks are not actually conditional). 4 are Prettier on `tmp/check-public-env.js`, which must not be committed. |
| Jest | PASS — `npm run test:ci`, 60 suites, 441 tests |
| Deno contracts | FAIL as a full run — 35 passed, 2 failed. Pricing, Wave 0, Razorpay webhook, and RLS passed. Failures are pre-existing on `HEAD`: `pinHash` base64 roundtrip under Deno, and `verify-org-email` source-order assertion (`work_email_pending: email` also appears in the earlier MSG91 prepare path). The Resend send path still writes pending email only after `sendRes.ok`. |
| Copy lint | FAIL — pre-existing hardcoded strings in `MobileVerifyNudgeStrip.tsx` and `SessionRecoveryModal.tsx` |

## Production browser tests

Desktop Chrome unless noted. Site data was cleared before the first run. No payment was completed. No SMS was sent.

| Phase | Result | Notes |
|-------|--------|-------|
| First 90 seconds | PASS | Name-only Start reached Home. Invalid mobile stayed on the form. Blank mobile did not trap. Greeting included Asha. Install/offer strips dismissed and Home stayed usable. Desktop onboarding has no separate goal step; a default goal is applied in code. |
| Media/session exit | PASS | Breathe chimes and Listen audio were playing, then paused on leave, and the URL returned to `/`. Video Close removed the YouTube iframe and returned to `/`. Clear Head, Habits, and Daily Flow Go back returned cleanly. Yoga session start is behind the payment-gate OTP, so yoga media was not started. Walk is not on the desktop Home row; at 390px it started and Leave returned to `/`. Permission denial was not shown. |
| OTP UI | PASS | Direct `/OtpVerify` is Oops, and Return home goes to `/`. Invalid mobile is rejected before send. Checkout OTP shows Send code, does not send on open (no MSG91 request), and Go back returns to details. Fourth-digit auto-submit was code-inspected only: digit entry stores text, and Verify is a separate button. Live 4-digit entry was not done, because that UI appears after Send. |
| Membership pricing | PASS | Corporate ₹1,999 / year (was ₹3,999). Public ₹3,999 / year. Pay buttons matched. Terms required. Details → plan → Home Back works. Same prices at 390px width. |
| Razorpay open | NOT RUN | Pay with a format-valid mobile reached Confirm mobile. Razorpay did not open. Send code was not tapped. |
| Razorpay abandon | NOT RUN | Blocked by the OTP gate above. No charge, no abandon, no “Opening…” state observed. |
| Multiple tabs | NOT RUN | No order was created. Open-order reuse is code-tested in `create-razorpay-order` and the unique open-checkout index. |
| Payment recovery | CODE ONLY | `decideReconcile` cases are in the passing Jest suite. Pending, captured, failed, and amount-mismatch were not driven with a live Razorpay order. |
| Welcome Kit gate | PASS | Logged-out `/membership/headphones` shows no claim form. CTA is See membership and goes to `/membership`. |
| Claim URL navigation | PASS | Go back landed on `/` and stayed there. |
| Deep links | PASS | `/`, `/profile`, `/membership`, `/join`, `/breathe`, `/yoga`, `/listen`, `/legal/terms`, `/legal/privacy` render. `/OtpVerify` and an unknown path show Oops with Return home. |
| Sign-out | OWNER ONLY | This browser was a guest: Profile shows Free plan, Guest, and Sign in. No authenticated sign-out was available. |
| PWA/service worker | PASS | Offline banner appeared and Home stayed usable. Reload while offline still booted Home with the banner. The banner has no dismiss control; it clears when the device is online. Profile → Install Praani opens a sheet that Close dismisses. |

## Findings

```text
ID: P1-VAL-01
Severity: P3
Environment: production https://praani.app
URL/screen: Home greeting
Steps to reproduce: Finish onboarding with first name Asha.
Expected: Greeting uses the name.
Actual: Accessible name is "Good afternoon , Asha" (space before the comma).
Root cause: Greeting concatenation.
Fix: None this run. Copy only.
Production verified: Observed, not changed.
```

```text
ID: P1-VAL-02
Severity: P2
Environment: production https://praani.app
URL/screen: Home, first visit
Steps to reproduce: Clear site data, complete name-only onboarding.
Expected: Home usable without stacked prompts.
Actual: A corporate offer overlay intercepted the first dismiss click. Under it were a Verify mobile strip and a First Week card. Each can be closed. Home is usable afterward.
Root cause: Several first-run prompts mount together.
Fix: None this run. Outside the Phase 1 money defect bar.
Production verified: Observed, not changed.
```

```text
ID: P1-VAL-03
Severity: P2
Environment: production https://praani.app
URL/screen: /listen
Steps to reproduce: Open Meditate.
Expected: Library loads.
Actual: "Additional meditation library is temporarily unavailable" with Try again. Essentials (Body scan) still play.
Root cause: Upstream library fetch, not Phase 1 checkout.
Fix: None this run.
Production verified: Observed, not changed.
```

No P0. No release-scope P1.

## What was fixed

Nothing. No production defect in this pass met the P0/P1 fix bar.

## What was redeployed

Nothing.

## Owner-only checks

Not marked PASS. The owner still needs to do these:

- Real Corporate payment of ₹1,999
- Confirm captured
- Confirm Pro unlock
- Confirm receipt
- Sign out, sign back in, and confirm Pro restoration
- Real Welcome Kit OTP and claim
- iPhone Safari install
- Razorpay open and close/abandon for Corporate, then Public if practical (this agent stopped at Send code)
- Two-tab checkout once a verified mobile exists, without paying twice
- Authenticated sign-out

## Final decision

```text
NO-GO
```

P0 count: 0  
P1 count: 0  

The ship rule still fails because the required Razorpay abandon test did not run, and the owner payment/claim/device checklist is open.

Phase 2 (immutable invoice) must stay blocked.
