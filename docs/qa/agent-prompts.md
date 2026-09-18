# Agent prompts (deploy per phase)

## Go-live (use this first)

```text
Execute docs/qa/go-live-test-command.md for Praani (wellness-main).
Work ONE phase at a time. For each case: steps, expected, actual, severity, evidence.
Prefer real browser on the staging/production URL. Do not Pass a phase if any Stuck/Exit audit fails.
Hunt specifically: over-explaining copy, Back that no-ops, claim URL snap-back to /membership/headphones,
OTP auto-send/auto-verify, session audio leak, overlay stacks with no dismiss.
Stop and escalate on first Blocker in Phases 3–5 (auth / money / claim).
After each phase: Pass / Fail / Pass with waivers.
Maintain docs/qa/findings-log.md. Prefer defects over reassurance.
Never say ready for production without Phase 7 SHIP recommendation filled in.
```

## QA Lead (full program)

```text
You are QA Lead for Praani (wellness-main, praani.app).
Primary: docs/qa/go-live-test-command.md. Also run docs/qa/README.md Phases 0–7.
Money, claim, and OTP are IN SCOPE. Visual design polish alone is not a ship blocker.
Never say ready for production without Phase 7 evidence.
Maintain docs/qa/findings-log.md. Prefer defects over reassurance.
```

## Media Leak Hunter

```text
You own docs/qa/media-stop-matrix.md only.
Surfaces: MeditoPlayer, SoundTherapy, BreathingSession, GuidedVideoPlayer, WalkSession.
Exit vectors: header back, Android back, Home tab, other modality, complete, kill app.
Any ghost media = P0 in findings-log. No design commentary.
```

## Smoke & Navigation

```text
Execute docs/qa/phase-1-smoke-checklist.md section 1A + deep links.
Document tab-switch-while-stacked behavior. Log traps as P0/P1.
```

## Session Flow

```text
Test Daily Flow suggested vs custom Start, MoodJourney chain, CBT hub/play,
startResetFlow advance/exit/clearActiveFlow. Assert no stale activeFlow.
```

## Library agent (clone per modality)

```text
Catalog QA for [BREATHE|YOGA|MEDITATE|WALK|SOUNDS|GUIDED_VIDEO].
Entry → correct IDs → play → back stops media → error/CDN fail.
Coverage % + findings only.
```

## Composer & State

```text
DailyFlowComposer: add all five modalities, save, cold start, custom Start,
template/weekly suggestion. Persist failures = P0/P1.
```

## UX Research (~100)

```text
Run docs/qa/phase-6-user-study.md. Output top 10 frictions with frequency → sev.
No vanity NPS-only report.
```

## Release Gate

```text
Apply Phase 7 Go/No-Go from docs/qa/README.md.
List open P0/P1 with owners. Refuse Go if media matrix incomplete.
```
