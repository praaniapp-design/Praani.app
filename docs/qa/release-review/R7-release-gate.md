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
| Phase 1 web smoke | all Pass | **Pass** (local `serve:web` @ `b2900d3`; prod `praani.app` @ `6fcd4ba`) |
| media-stop matrix web | 100% | **Pass** (local; breathe back, sounds tab, video back) |

## Go / No-Go

| Decision | Date | SHA | Sign-off |
|----------|------|-----|----------|
| **Go (web/PWA)** | 2026-09-02 | `6fcd4ba` | Automated + local + production smoke pass; billing preview mode |

Program docs: [README.md](./README.md)

### Automatic No-Go (unchanged)

Ghost audio; broken custom Daily Flow Start; crash on common library open; Home back-stack trap.

## Native deferrals

Confirm [deferred-native.md](./deferred-native.md) attached to release notes.

## Deploy

Code pushed to `origin/main` (`6fcd4ba`). Netlify deploys from `main` when Git-connected.

Set `EXPO_PUBLIC_BILLING_DISABLED=true` in Netlify env. Production smoke on `praani.app` (2026-09-02):

| Check | Result |
|-------|--------|
| `/listen/player` (no params) | Pass — safe UI, Go home |
| `/daily-flow/studio` (no params) | Pass — safe UI, Go back |
| `/checkin` | Pass — mood chips + Next |
| `/` Home | Pass — daily flow, modalities, nav |
| `theme-color` meta | Pass — `#2E5E4E` |

Wave 2 billing: see [deploy-razorpay-go-live.md](../../deploy-razorpay-go-live.md); flip `EXPO_PUBLIC_BILLING_DISABLED=false` after Razorpay test payment.

## Local smoke evidence (2026-09-01)

| Check | Result |
|-------|--------|
| `/listen/player` (no params) | Pass — "Session not found" |
| `/daily-flow/studio` (no params) | Pass — safe modality UI |
| `/breathe/box` → Close session | Pass — returns Home |
| `/checkin` | Pass — form opens |
| `/video/player/breath-478-sleep` → Go back | Pass — returns Home |
| Sounds Rain → Home tab | Pass — navigation OK |
