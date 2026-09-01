# Release review baseline

**Date:** 2026-09-01  
**Branch:** `main`  
**Ship:** web/PWA only; billing disabled

## TypeScript

| Metric | Value |
|--------|------:|
| Command | `npx tsc --noEmit` |
| Exit code | 2 (fail) |
| Total errors | **67** |
| Files with errors | **33** |

### Top error files

| Count | File |
|------:|------|
| 17 | `data/yoga/studio-library.ts` (missing `subtitle`) |
| 4 | `components/medito/ListenToolsSection.tsx` |
| 4 | `screens/Home/concepts/AuraSanctuaryHome.tsx` |
| 3 | `data/listenQuickPicks.ts` |
| 3 | `screens/Home/concepts/HomeConceptMinimal.tsx` |
| 2+ | Alternate home concepts, yoga components, session screens |

### CI gap

- No `typecheck` npm script
- `.github/workflows/typecheck.yaml` uses `yarn install --frozen-lockfile` + Node 14; repo has `package-lock.json` only
- `.github/workflows/cypress.yaml` same yarn defect

## ESLint

| Metric | Value |
|--------|------:|
| Command | `npm run lint` |
| Exit code | 1 (fail) |
| Total problems | **1525** |
| Errors | **250** |
| Warnings | **1275** |
| Auto-fixable | 118 errors, 701 warnings |

## Pre-commit

- `.husky/pre-commit` runs `lint-staged` → Prettier only (no lint, no typecheck)

## Jest

| Metric | Value |
|--------|------:|
| Test files | 35 |
| Coverage thresholds | none |
| CI | `.github/workflows/test.yaml` — `npx jest --watchAll=false` |

## Known shipping defects (pre-fix)

| ID | Class | Detail |
|----|-------|--------|
| Theme | P0-class | Missing tokens: `accentPurple`, `spacing.xs`, `overlay`, `shadow` vs `shadows`, Skia `primary` |
| Nav | P0 | `listen/player`, `daily-flow/studio` crash without params |
| Content | P1 | `data/soundTherapy.ts` unwired; 8 essentials on personal Netlify host |
| Reachability | P2 | 7 orphan routes; CheckIn unreachable from Studio home |
| Compat | P1 | Walk dead-end on desktop web; banner z-index stack |

## Re-measure after R1–R7 (2026-09-01)

| Metric | Before | After |
|--------|--------|-------|
| `npm run typecheck` | 67 errors | **0 errors** |
| `npm run lint` (errors) | 250 | **0 errors** (488 warnings) |
| `npx jest --watchAll=false` | partial | **243/243 pass** |
| `npm run build:web` | not run | **pass** |
| Shipping theme crashes | 5 missing tokens | **0** (contract test) |
| Deep-link param crashes | 2 | **0** (safe UI) |
| Dead components removed | 19 | **0** |
| Bundled Netlify audio URLs | 10 | **0** |

```bash
npm run typecheck
npm run lint
npx jest --watchAll=false
npm run build:web
```
