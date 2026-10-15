# Deferred native items (not web/PWA blockers)

Ship target for this release is **web/PWA only**. These items are logged for a future iOS/Android store release.

| Area | Finding | File(s) | Severity when native ships |
|------|---------|---------|----------------------------|
| Notifications | No `expo-notifications`; reminders web/PWA only | `hooks/useNotificationBootstrap.ts` | P0 |
| Walk | Pedometer + `expo-sensors`; web uses DeviceMotion | `services/walk/adapters/*` | Verify on device |
| Listen audio | `staysActiveInBackground: true` | `screens/ListenPlayerScreen.tsx` | P1 — document product rule |
| Skia orb | `SkiaBreathOrb.native.tsx` theme `primary` | `components/skia/SkiaBreathOrb.native.tsx` | P2 — fixed in R3 |
| Haptics | Mostly guarded; tab bar unguarded on web only | `StudioTabBarView.tsx` | N/A web |
| Analytics | Amplitude native; web stub | `utils/analytics.web.ts` | P2 |
| Crash reporting | No Sentry; `AppErrorBoundary` dev-only log | `components/AppErrorBoundary.tsx` | P1 |
| Guided video | Native shows “use web app” stub | `GuidedYoutubePlayer.tsx` | P0 for native video |
| EAS | `eas.json` exists; no CI build pipeline | `eas.json` | Process |

## Device QA still required before native Go

- Android hardware back + media stop (F-002, F-003, F-004)
- iOS silent switch + audio session
- Background/kill mid-session (Phase 4 chaos)
