# QA findings log

Append-only. Newest at top.

---

## F-009 — Headphone claim banner intercepts player chrome (web)
- **Sev:** P2  
- **Module:** billing UI / media  
- **Status:** Fixed (same change as F-008 expansion)  
- **Finding:** Banner overlay blocked Medito “Close session” and Guided Video “Go back” clicks until dismissed.  
- **Resolution:** Also hide banner on `MeditoPlayer`, `GuidedVideoPlayer`, `BreathingSession`.

## F-008 — Membership headphone claim banner overlays CBT journey
- **Sev:** P2  
- **Module:** cbt / billing UI  
- **Status:** Fixed  
- **Resolution:** `HeadphoneClaimBanner` hides on `CbtJourneyHub` / `CbtJourneyPlay` via `rootNavigationRef` (banner sits outside `NavigationContainer`, so `useNavigationState` was invalid — briefly crashed app until ref-based fix).  
- **Verify:** Web `/clear-head` + `/clear-head/boss-scolded` — no Claim button in a11y tree.

## F-010 — Phase 1B web media-stop smoke (partial Pass)
- **Sev:** n/a  
- **Module:** media  
- **Status:** Partial Pass (2026-08-21, Chrome localhost:8081)  
- **Sounds:** Play Rain → NOW PLAYING → tab Home. UI cleared; `useFocusEffect` stop path exercised. (expo-av web exposes no `<audio>` DOM — cannot assert HTMLAudioElement pause.)  
- **Medito:** Power of Love playing → Close session → Medito home. Unmount `unloadAll()` path exercised. Ambient+main both unloaded in code.  
- **Guided video:** Day 1 BK meditation Play → Pause control active → Go back → **0 YouTube iframes** on library.  
- **Still open:** Android hardware back; OS background behavior (F-002); Breathe session manual; overlap attacks in media-stop-matrix.

## F-006 — Unit gate (catalog / mood / daily flow / reset walk)
- **Sev:** n/a  
- **Module:** automation  
- **Status:** Pass (2026-08-21)  
- **Command:** jest moodFlowEngine, guidedVideos, dailyFlowWeek, resetFlowNavigation.walk, breathingTechniques, listenEssentials  
- **Result:** exit 0 — does **not** replace Phase 1 manual media/back matrix  

---

## F-007 — Web smoke: CBT Boss path reaches solution cards (Pass)
- **Sev:** n/a  
- **Module:** cbt  
- **Status:** Pass (2026-08-21, Chrome via localhost:8081)  
- **Build:** `d123f2e`  
- **Steps:** Onboarding → Skip to Home (landed on Clear your head via prior `/clear-head` route) → Boss gave hard feedback → work deliverable → clear fix → own it → **24-hour repair plan** + **Short status line** cards shown with Done / Answer again / Pick another situation.  
- **Notes:** Deep link `/clear-head` still requires completing welcome/onboarding first on fresh profile.

## F-001 — Baseline: uncommitted CBT / mind-tools on working tree
- **Sev:** P2 (process)  
- **Module:** nav / cbt  
- **Status:** Fixed  
- **Resolution:** Pushed in `d123f2e` (CBT + Home entry + QA docs).

## F-002 — MeditoPlayer `staysActiveInBackground: true`
- **Sev:** P1 candidate (product decision) / P0 if audio survives **in-app** navigation  
- **Module:** media / meditate  
- **Status:** Needs manual confirm on device; web Close session smoke OK (F-010)  
- **Code:** `screens/MeditoPlayerScreen.tsx` — `Audio.setAudioModeAsync({ staysActiveInBackground: true })`  
- **Expected product rule:** Leaving the player screen (back / other route) must unload. Backgrounding the **app** may continue audio (meditation UX) — **document** which is intended.  
- **Test:** Play track → header back → Home must be silent. Play → home button (OS) → optional continue; returning to app then leaving player must still clean up.

## F-003 — Guided video depends on unmount destroy
- **Sev:** P1 if modal keeps mounted  
- **Module:** media / video  
- **Status:** Web smoke Pass (F-010 — 0 iframes after back); Android/iOS ☐  
- **Code:** `GuidedYoutubePlayer` destroys player in effect cleanup; `GuidedVideoPlayer` is stack modal.  
- **Test:** Play → back → immediately confirm no YouTube audio under Home; rapid open second video.

## F-004 — SoundTherapy focus cleanup looks solid (positive)
- **Sev:** n/a  
- **Module:** sounds  
- **Status:** Code Pass; web tab-leave smoke Pass (F-010); Android ☐  
- **Code:** `useFocusEffect` + unmount `stop()` in `SoundTherapyScreen.tsx`.

## F-005 — Breathing audio release on unmount (positive)
- **Sev:** n/a  
- **Module:** breathe  
- **Status:** Code Pass; manual ☐  
- **Code:** `BreathingExercise` calls `releaseBreatheSessionAudio` on cleanup.

---

## Template

```text
## F-XXX — Title
- Sev:
- Module:
- Status: Open|Fixed|Waived
- Build/SHA:
- Platform:
- Steps:
- Expected:
- Actual:
- Media still playing? Y/N
```
