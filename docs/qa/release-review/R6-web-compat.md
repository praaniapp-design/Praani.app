# R6 — Web/PWA UI and compatibility

**Agent:** Web Compat Auditor  
**Platform:** Chrome + Safari; viewports 320 / 768 / 1440

## Checklist

| # | Area | Task | Status |
|---|------|------|--------|
| R6.1 | Walk | Desktop web: hide FAB or show “Use phone” state | |
| R6.2 | Banners | Single top banner priority: Offline > Update > Headphone | |
| R6.3 | Layout | `webMaxWidth` on `HomeConceptShell` | |
| R6.4 | Keyboard | `KeyboardAvoidingView` on AddHabit + DailyFlowComposer path name | |
| R6.5 | Haptics | Guard `StudioTabBarView` + `StudioBottomPanel` on web | |
| R6.6 | a11y | Labels on PwaInstallBanner, AddHabit Create, DailyFlowComposer Save | |
| R6.7 | PWA | Align `theme-color` manifest vs index.html | |
| R6.8 | Viewport | Document `user-scalable=no` deferral or relax | |

## Exit

- [ ] No Walk dead-end on desktop without explanation
- [ ] Banner stack does not block session chrome
- [ ] Form screens usable with on-screen keyboard (mobile web)
