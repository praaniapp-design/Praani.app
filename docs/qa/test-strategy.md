# Praani QA — Test Strategy

**Product:** Praani (`praani.app`)  
**Codebase:** `wellness-main`  
**Ship target:** Web / PWA (native store builds deferred — see [release-review/deferred-native.md](./release-review/deferred-native.md))  
**Companion docs:** [risk-register.md](./risk-register.md) · [traceability.md](./traceability.md) · [README.md](./README.md)

This is the master quality strategy for production readiness. It extends the existing phase program (Phases 0–7) and release-review track (R1–R7) with explicit money/security gates and a layered CI pyramid.

---

## 1. Quality model (severity)

Reuse the ladder in [README.md](./README.md), with a **money / security clause**:

| Sev | Definition |
|-----|------------|
| **P0** | Crash, data loss, ghost media, core path blocked, wrong gated unlock, **or any incorrect charge, price bypass, or auth bypass** |
| **P1** | Major flow broken, wrong content ID, back lands wrong place, paid user shown failure after successful charge |
| **P2** | Edge / rare case with a workable workaround |
| **P3** | Cosmetic, copy inconsistency, or minor usability (task still succeeds) |

**Release rules**

- **P0 = 0** — no waiver, ever.
- **P1 = 0** or written waiver with a named owner and expiry.
- Every defect gets an ID in [findings-log.md](./findings-log.md) (and Wave 0 audit items live in [risk-register.md](./risk-register.md)).
- Every critical journey maps to a guarding test in [traceability.md](./traceability.md).

---

## 2. Test layers (L0–L8)

```text
Commit / PR
  → L0 Static gates          (blocks merge)
  → L1 Unit / reducer
  → L2 Edge contract / abuse
  → L3 Playwright journeys   (blocks deploy)
  → L4 Chaos / resilience    (per RC)
  → L5 Performance budget    (per RC)
  → L6 Accessibility         (per RC)
  → L7 Content / UX sweep    (per RC)
  → L8 User study            (after L0–L7 green)
  → Release gate (Phase 7 / R7)
```

| Layer | Name | What it proves | Primary artifacts |
|-------|------|----------------|-------------------|
| **L0** | Static gates | Typecheck, lint, Deno check on edge functions, Jest coverage floor, copy lint | `.github/workflows/ci.yaml`, `deno check`, `scripts/check-copy-strings.js` |
| **L1** | Unit / reducer | Billing, membership, entitlements, pricing, PIN hash, free-tier boundaries | `__tests__/`, `services/billing/contentAccess.ts`, Deno `_shared` tests |
| **L2** | Edge contract / abuse | Happy path + abuse matrix; Wave 0 security regressions; RLS policy text | `supabase/functions/_tests/` |
| **L3** | Playwright journeys | Nine mapped journeys + deep links + PWA SW against real `dist` | `e2e/`, `playwright.config.ts` |
| **L4** | Chaos / resilience | Network drop after pay, ghost audio, slow 3G, clock skew, storage tamper, SW update | Playwright route/CDP suites; [media-stop-matrix.md](./media-stop-matrix.md) |
| **L5** | Performance | Blocking web artifact budget (entry + total JS bytes, required PWA artifacts); TTI / time-to-first-audio still manual | `scripts/check-web-budget.js` via `npm run perf:budget` in `pwa-build` |
| **L6** | Accessibility | axe-core serious/critical = 0 on routes; touch targets / labels | Playwright + axe |
| **L7** | Content / UX | Terminology lock, error presenter, loading/error matrix, dead-code removal | Copy lint allowlist burn-down |
| **L8** | User study | Real friction after known bugs are gone | [phase-6-user-study.md](./phase-6-user-study.md) |

**CI cadence**

- **Every push and pull request:** L0–L3.
- **Every release candidate:** L4–L7 + Phase 1 smoke + media-stop matrix + deep-link smoke.
- **After L0–L7 green:** L8 (~100-user protocol).

---

## 3. CI gates

| Gate | Blocks | Pass criteria |
|------|--------|---------------|
| Merge | L0 (and L1–L2 when present) | `typecheck` / `lint` / Jest (coverage ≥ floor) / `deno check` + Wave 0 Deno regressions green |
| Deploy to staging / prod | L3 + release checklist | Playwright journeys + deep links green on Chromium + WebKit + mobile viewport |
| Go / No-Go (R7 / Phase 7) | Human sign-off | See exit criteria below |

Payments **are in scope** for security and correctness: Razorpay **test mode** and intercepted order APIs for automation; never rely on a server-side ₹1 “test” tier (removed in Wave 0).

---

## 4. Entry criteria

A build may enter a gated test cycle when:

1. SHA / branch recorded ([phase-0-baseline.md](./phase-0-baseline.md) pattern).
2. Secrets for the target env are present (Supabase, Razorpay test keys, `PUSH_SEND_SECRET` in non-local).
3. Wave 0 migration applied on the target DB (`20260907160000_security_hardening_wave0.sql`).
4. Billing mode documented (`EXPO_PUBLIC_BILLING_DISABLED` on/off) for the run.
5. Open P0 count from prior cycle = 0 (or this is the cycle that fixes them).

---

## 5. Exit criteria (release Go)

Aligned with [README.md](./README.md) Phase 7 and [release-review/R7-release-gate.md](./release-review/R7-release-gate.md):

- [ ] P0 = 0 (no waiver)
- [ ] P1 = 0 or waived with named owner + date
- [ ] Media-on-back / media-stop matrix 100% on ship platforms (web/PWA)
- [ ] Custom Daily Flow Start verified
- [ ] Deep-link smoke pass ([traceability.md](./traceability.md) deep-links row)
- [ ] L0–L3 green on the release candidate SHA
- [ ] L4–L7 executed on RC; blockers filed or waived
- [ ] Risk register: all FIXED or explicitly OPEN/ACCEPTED with owner ([risk-register.md](./risk-register.md))
- [ ] Phase 6 critical themes fixed or deferred with owner

**Automatic No-Go:** ghost audio; broken custom Daily Flow Start; crash on common library open; Home back-stack trap; price/auth bypass.

---

## 6. Ownership

| Area | Owner role | Notes |
|------|------------|--------|
| Quality model / Go–No-Go | QA Lead | Severity, waivers, R7 sign-off |
| L0 static / CI | Automation | Workflows, Deno check, coverage ratchet |
| L1 unit / entitlements | Automation + Billing | `contentAccess`, redux billing |
| L2 edge / RLS | Backend / Security | `supabase/functions/_tests/` |
| L3 Playwright journeys | Automation + Smoke | Maps to J1–J9 |
| L4 chaos / media | Media Lifecycle + Reliability | Extends media-stop matrix |
| L5 performance | Platform | LHCI budgets |
| L6 a11y | Platform + UX Research | axe + manual burn-down |
| L7 content / copy | UX Research + Product | Terminology, error presenter |
| L8 user study | UX Research | [phase-6-user-study.md](./phase-6-user-study.md) |
| Payments correctness | Billing + QA Lead | Razorpay test mode + contract tests |
| Release review R1–R7 | Release Gate | [release-review/README.md](./release-review/README.md) |

---

## 7. Web / PWA scope

**In scope**

- Chromium, WebKit, and a mobile viewport against the production `dist` build.
- Service worker registration, offline navigation, and update banner (`SKIP_WAITING`).
- Membership, checkout (test mode), PIN unlock, headphone claim, receipts — for **security and correctness**.
- Deep links from `navigation/LinkingConfiguration.ts`.

**Out of scope (deferred)**

- Native App Store / Play builds, Detox, Maestro — [release-review/deferred-native.md](./release-review/deferred-native.md).
- Visual design polish as a ship blocker (unless it causes a task failure → then P2/P3 or higher per model).

---

## 8. Links to existing phase docs

| Doc | Role |
|-----|------|
| [README.md](./README.md) | Program overview, severity, agents, Phase 7 |
| [phase-0-baseline.md](./phase-0-baseline.md) | Freeze / matrix |
| [phase-1-smoke-checklist.md](./phase-1-smoke-checklist.md) | Nav + media smoke |
| [phase-2-libraries.md](./phase-2-libraries.md) | Library depth |
| [media-stop-matrix.md](./media-stop-matrix.md) | Ghost-audio gate |
| [phase-6-user-study.md](./phase-6-user-study.md) | L8 protocol |
| [findings-log.md](./findings-log.md) | Defect log |
| [release-review/README.md](./release-review/README.md) | R1–R7 web/PWA ship gate |
| [risk-register.md](./risk-register.md) | Wave 0 audit risks |
| [traceability.md](./traceability.md) | Journey → test IDs |
