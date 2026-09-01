# R7 — Release gate

**Agent:** Release Gate  
**Prerequisite:** R1–R6 fix cycles complete

## Automated gates

```bash
npm run typecheck
npm run lint
npx jest --watchAll=false
npm run build:web
```

| Gate | Required | Status |
|------|----------|--------|
| typecheck | 0 errors | **Pass** |
| lint | 0 errors | **Pass** (488 warnings documented) |
| jest | exit 0 | **Pass** (243/243) |
| build:web | exit 0 | **Pass** |
| Phase 1 web smoke | all Pass | Manual — run before deploy |
| media-stop matrix web | 100% | Manual — run before deploy |

## Go / No-Go

| Decision | Date | SHA | Sign-off |
|----------|------|-----|----------|
| **Go** (automated) | 2026-09-01 | pending commit | All automated gates pass; manual smoke + media matrix required on staging |

Program docs: [README.md](./README.md)

### Automatic No-Go (unchanged)

Ghost audio; broken custom Daily Flow Start; crash on common library open; Home back-stack trap.

## Native deferrals

Confirm [deferred-native.md](./deferred-native.md) attached to release notes.

## Pre-deploy checklist

1. Run [phase-1-smoke-checklist.md](../phase-1-smoke-checklist.md) on Chrome (320 / 768 / 1440px)
2. Run [media-stop-matrix.md](../media-stop-matrix.md) — 100% on web
3. Verify custom Daily Flow Start from Home
4. Spot-check deep links: `/listen/player`, `/daily-flow/studio` (missing params → safe UI)
5. Deploy `dist/` from `npm run build:web` with `EXPO_PUBLIC_BILLING_DISABLED=true`
