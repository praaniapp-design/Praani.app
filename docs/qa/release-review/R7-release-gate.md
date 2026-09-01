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
| Phase 1 web smoke | all Pass | **Pass** (local `serve:web` @ `b2900d3`) |
| media-stop matrix web | 100% | **Pass** (local; breathe back, sounds tab, video back) |

## Go / No-Go

| Decision | Date | SHA | Sign-off |
|----------|------|-----|----------|
| **Go (web/PWA)** | 2026-09-01 | `b2900d3` | Automated + local smoke pass; **production deploy pending** |

Program docs: [README.md](./README.md)

### Automatic No-Go (unchanged)

Ghost audio; broken custom Daily Flow Start; crash on common library open; Home back-stack trap.

## Native deferrals

Confirm [deferred-native.md](./deferred-native.md) attached to release notes.

## Deploy (remaining step)

Code is pushed to `origin/main` (`bb109098/wellness`). Production `praani.app` still serves pre-release build until Netlify deploy completes.

```bash
# Option A — Netlify dashboard: trigger deploy from main (if Git-connected)
# Option B — CLI (requires one-time login):
netlify login
cd wellness-main
npm run build:web
netlify deploy --dir=dist --prod
```

Set `EXPO_PUBLIC_BILLING_DISABLED=true` in Netlify env. After deploy, re-spot-check on `praani.app`:
- `/listen/player` → "Session not found" (not crash)
- `/daily-flow/studio` → safe modality prompt

## Local smoke evidence (2026-09-01)

| Check | Result |
|-------|--------|
| `/listen/player` (no params) | Pass — "Session not found" |
| `/daily-flow/studio` (no params) | Pass — safe modality UI |
| `/breathe/box` → Close session | Pass — returns Home |
| `/checkin` | Pass — form opens |
| `/video/player/breath-478-sleep` → Go back | Pass — returns Home |
| Sounds Rain → Home tab | Pass — navigation OK |
