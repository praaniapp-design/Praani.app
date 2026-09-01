# Release review — agent prompts

Deploy one agent per phase. **Do not edit code.** Append findings to `docs/qa/findings-log.md` as F-020+.

## Global contract (prepend to every prompt)

```text
You are auditing Praani (wellness-main) for web/PWA ship.
READ-ONLY: do not modify source files.
Log every defect to docs/qa/findings-log.md using the bug template in docs/qa/README.md.
Severity: P0 crash/ghost media/blocker, P1 major flow, P2 edge, P3 minor.
Prefer finding defects over reassurance.
Billing/paywall OUT OF SCOPE (EXPO_PUBLIC_BILLING_DISABLED=true).
Payment gateway OUT OF SCOPE.
Evidence required per checklist row (URL, command output, file:line).
```

---

## R1 — Code Health Auditor

```text
Execute docs/qa/release-review/R1-code-health.md.
Run: npx tsc --noEmit, npm run lint, npx jest --watchAll=false.
Classify each TS error as shipping-code vs dead-code (screens/Home/concepts/* except HomeConceptStudio).
Report CI workflow drift (.github/workflows/typecheck.yaml, cypress.yaml vs package-lock.json).
Output: error classification table + lint error rule histogram + jest result.
```

---

## R2 — Route & Reachability Auditor

```text
Execute docs/qa/release-review/R2-dead-code.md.
Inventory: navigation/MainNavigator.tsx, LinkingConfiguration.ts, active HomeConceptStudio entry points.
List orphan routes, dead components (zero imports), unwired home concepts.
Recommend wire vs deep-link-only per route.
Do not delete files — recommend only.
```

---

## R3 — Theme Contract Auditor

```text
Execute docs/qa/release-review/R3-theme-contract.md.
Grep BreatheTheme, YogaTheme, HomeStudioTheme usage in components/screens (exclude screens/Home/concepts/).
List every theme property access that has no key on the theme object.
Verify F-015 class (runtime crash from missing phase/accentPurple/overlay).
```

---

## R4 — Deep Link Auditor

```text
Execute docs/qa/release-review/R4-deep-links.md.
For each path in LinkingConfiguration.ts test: valid URL, missing params, garbage id on localhost:8081.
Priority crashes: listen/player, daily-flow/studio, breathe/:id without id.
Verify canGoBack() → Main fallbacks on session screens.
Media still playing? N/A for this phase.
```

---

## R5 — Content Integrity Auditor

```text
Execute docs/qa/release-review/R5-content-integrity.md.
Audit data/soundTherapy.ts, listen-essentials.json, guided video playlists.
Run jest: dailyFlowWeek, moodFlowEngine, guidedVideos, listenEssentials, breathingTechniques.
Skip billing/gating (disabled). Report dangling IDs, Netlify URLs, silent load failures.
```

---

## R6 — Web Compat Auditor

```text
Execute docs/qa/release-review/R6-web-compat.md.
Platform: web Chrome + Safari. Viewports 320, 768, 1440.
Walk desktop dead-end, banner z-index stack, HomeConceptShell width, KAV on AddHabit/DailyFlowComposer,
unguarded haptics on StudioTabBarView, a11y label gaps on install banners and form CTAs.
```

---

## R7 — Release Gate

```text
Execute docs/qa/release-review/R7-release-gate.md.
Re-run phase-1-smoke-checklist.md and media-stop-matrix.md for web.
Verify: typecheck 0, lint 0 errors, jest green, P0=0, P1=0 or waived.
List native deferrals from deferred-native.md.
Refuse Go if any automatic No-Go from docs/qa/README.md applies.
```

---

## QA Lead (orchestrator)

```text
Run release-review phases R1→R7 in order. R4/R5/R6 may parallelize after R3.
After each phase: summarize findings, wait for fix cycle, update baseline.md metrics.
Never sign Go without R7 evidence.
```
