# Phase 0 — Baseline freeze

| Field | Value |
|-------|--------|
| **Date opened** | 2026-08-21 |
| **Branch** | `main` |
| **Last pushed commit** | `d123f2e` — Add Clear your head CBT journeys and pre-production QA program |  
| **Working tree note** | CBT + QA docs pushed. Only leftover untracked: `constants/HomeStudioTheme.dark.ts.bak` (ignore). |
| **Site** | `https://praani.app` (AppConfig) |
| **Billing** | Out of scope (Razorpay). Respect `EXPO_PUBLIC_BILLING_DISABLED` / paywall stubs — do not deep-test payments. |
| **Design polish** | Out of scope |

## Device matrix (minimum)

| Platform | Target | Owner |
|----------|--------|-------|
| Web Chrome (latest) | Primary smoke | Smoke + Media |
| Web Safari | PWA / audio quirks | Platform |
| Android mid-range | Hardware back + media | Smoke + Media |
| Android low-end | Perf / crash | Chaos |
| iOS recent | Silent switch + audio session | Media + Platform |

## Environments

| Env | Use |
|-----|-----|
| Local `npm run web` / Expo | Dev smoke |
| Staging / preview deploy (if any) | Pre-prod |
| Production `praani.app` | Final gate only after Go |

## Severity (locked)

See [README.md](./README.md).

## Exit Phase 0

- [x] SHA / branch recorded  
- [x] Matrix agreed (this file)  
- [x] Bug template published  
- [ ] **Human:** Cut a testable build that includes CBT + Daily Flow Composer (commit or local build note)  
- [ ] **Human:** Assign agent owners for Phase 1  

**Next:** [phase-1-smoke-checklist.md](./phase-1-smoke-checklist.md)
