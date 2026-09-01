# R1 — Code health gate

**Agent:** Code Health Auditor  
**Fix owner:** human + implementer after sign-off

## Tasks

| # | Task | Evidence | Status |
|---|------|----------|--------|
| R1.1 | Run `npx tsc --noEmit`; list every error with file:line | paste or link | |
| R1.2 | Classify each error: **shipping** vs **dead-code** (alternate homes, unused) | table in findings | |
| R1.3 | Run `npm run lint`; count errors vs warnings by rule | summary | |
| R1.4 | Verify `npm run test` / `npx jest --watchAll=false` | exit 0 | |
| R1.5 | Confirm CI workflows: test.yaml, lint.yaml, typecheck.yaml, cypress.yaml, pwa-build.yaml | file paths | |

## Fix cycle (post-audit)

| # | Fix | Verify |
|---|-----|--------|
| F1 | Add `"typecheck": "tsc --noEmit"` to package.json | `npm run typecheck` |
| F2 | Repair typecheck.yaml → npm ci, Node 20, `npm run typecheck` | CI green |
| F3 | Repair cypress.yaml → npm, Node 20 | CI green |
| F4 | Extend pre-commit: lint-staged includes eslint on staged ts/tsx | commit hook |
| F5 | Fix shipping TS errors (navigate Main, studio-library subtitle, HabitsHome walk) | 0 shipping errors |

## Exit

- [ ] Shipping-code TS errors = 0
- [ ] `typecheck` script exists and passes
- [ ] CI typecheck workflow uses npm + Node 20

## Known shipping errors (baseline)

- `navigate('Main')` — BreathingScreen, BreathingSessionScreen, MeditoPlayerScreen, GuidedVideoPlayerScreen, DailyFlowComposerScreen, YogaHomeScreen, MeditoHomeScreen
- `data/yoga/studio-library.ts` — 17× missing `subtitle`
- `screens/HabitsHomeScreen.tsx` — `"walk"` not in union
