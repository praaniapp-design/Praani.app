# QA findings log

Append-only. Newest at top.

---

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

## F-008 — Membership headphone claim banner overlays CBT journey
- **Sev:** P2  
- **Module:** cbt / billing UI  
- **Status:** Open  
- **Platform:** web  
- **Finding:** “Claim a free Bluetooth headphone” banner sits on top of CBT question/cards screens and can crop the question title. Distracts from situation guide; not Razorpay checkout itself but membership promo.  
- **Suggest:** Hide claim banner on `CbtJourneyHub` / `CbtJourneyPlay` or push content below safe area.

## F-001 — Baseline: uncommitted CBT / mind-tools on working tree
- **Sev:** P2 (process)  
- **Module:** nav / cbt  
- **Status:** Fixed  
- **Resolution:** Pushed in `d123f2e` (CBT + Home entry + QA docs).

## F-002 — MeditoPlayer `staysActiveInBackground: true`
- **Sev:** P1 candidate (product decision) / P0 if audio survives **in-app** navigation  
- **Module:** media / meditate  
- **Status:** Needs manual confirm  
- **Code:** `screens/MeditoPlayerScreen.tsx` — `Audio.setAudioModeAsync({ staysActiveInBackground: true })`  
- **Expected product rule:** Leaving the player screen (back / other route) must unload. Backgrounding the **app** may continue audio (meditation UX) — **document** which is intended.  
- **Test:** Play track → header back → Home must be silent. Play → home button (OS) → optional continue; returning to app then leaving player must still clean up.

## F-003 — Guided video depends on unmount destroy
- **Sev:** P1 if modal keeps mounted  
- **Module:** media / video  
- **Status:** Needs manual confirm  
- **Code:** `GuidedYoutubePlayer` destroys player in effect cleanup; `GuidedVideoPlayer` is stack modal.  
- **Test:** Play → back → immediately confirm no YouTube audio under Home; rapid open second video.

## F-004 — SoundTherapy focus cleanup looks solid (positive)
- **Sev:** n/a  
- **Module:** sounds  
- **Status:** Code Pass; manual ☐  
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
