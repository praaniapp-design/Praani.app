# Phase 1 — Basic smoke checklist

**Goal:** Ship blockers only — back stack, media stop, correct content opens.  
**Exit:** P0 = 0 on this checklist for ship platforms.

Mark: `Pass` / `Fail` / `Blocked` / `N/A`  
Log Failures in [findings-log.md](./findings-log.md).

**Web sign-off build:** `b2900d3` (release review R1–R7) — local `serve:web` smoke 2026-09-01.  
**Android / iOS:** Not executed in this pass (N/A until device run).

---

## 1A — Navigation / back

For each row: open from Home (or noted entry) → exercise → header back → (Android) hardware back.

| # | Screen / flow | Header back | Hardware back | No orphan route | Result | Notes |
|---|---------------|-------------|---------------|-----------------|--------|-------|
| N1 | BreathingScreen → TechniqueDetail → Session | Pass (deep `/breathe/box`) | N/A web | Pass after F-011 | Pass (web) | Deep-link Done was stuck until `leaveSession` → Main |
| N2 | YogaHome → Explore → CourseDetail → GuidedSession | Pass (deep `/yoga` opens YogaHome) | N/A | Pass | Partial (web) | Hub deep link only this pass |
| N3 | MeditoHome → track → MeditoPlayer | Pass | N/A | Pass | Pass (web) | Prior F-010 + safe leave F-012 |
| N4 | WalkHome → WalkSession | Pass | N/A | Pass | Pass (web) | `/walk` → session → Go back → WalkHome |
| N5 | Sounds (SoundTherapy) play → leave tab | Pass | N/A | Pass | Pass (web) | F-010 |
| N6 | GuidedVideoHome → Player | Pass | N/A | Pass | Pass (web) | F-010; deep `/video/player/breath-478-sleep` |
| N7 | MoodJourney → Start path / first step | Pass | N/A | Pass | Pass (web) | Start Stay steady → `mood-calm` breathe; Close → Home |
| N8 | CbtJourneyHub → Play → cards → Done | Pass | N/A | Pass | Pass (web) | F-007 |
| N9 | DailyFlowComposer → Add → Studio → back to composer | — | N/A | — | Partial | Default path edited via Save; Add/Studio not re-walked this pass |
| N10 | DailyFlowComposer Save → Home | Pass | N/A | Pass | Pass (web) | Save → Main; “My daily flow” |
| N11 | HabitsHome → AddHabit → back | Pass | N/A | Pass | Pass (web) | Banner intercept fixed via allowlist (F-013) |
| N12 | CheckIn long form → back | Pass | N/A | Pass | Pass (web) | `/checkin` deep link + Close (R2 wire) |
| N13 | Deep link `clear-head` | Pass | N/A | Pass | Pass (web) | F-008 verify |
| N14 | Deep link `mood-journey` | Pass | N/A | Pass | Pass (web) | |
| N15 | Deep link `daily-flow` | Pass | N/A | Pass | Pass (web) | |
| N16 | Deep link `video/player/:videoId` | Pass | N/A | Pass | Pass (web) | `breath-478-sleep` |
| N17 | Tab switch while session stack open | Pass (Sounds→Breathe URL) | N/A | Pass | Pass (web) | NOW PLAYING cleared |

---

## 1B — Media must stop (P0 if Fail)

Full matrix: [media-stop-matrix.md](./media-stop-matrix.md)

Minimum sign-off:

| Surface | Back stops | Tab away stops | Start other modality stops | Result |
|---------|------------|----------------|----------------------------|--------|
| MeditoPlayer (main + ambient) | Pass (web Close) | — | Pass → Video (F-014) | Pass (web) |
| SoundTherapy | Pass | Pass → Home | Pass → Breathe (F-014) | Pass (web) |
| BreathingSession (cues + bg music) | Pass (Close / resetExit) | — | — | Pass (web) |
| GuidedVideoPlayer | Pass (0 iframes) | — | — | Pass (web) |
| WalkSession (no ghost timers) | Pass (back before Start walking) | — | — | Pass (web) |

---

## 1C — Correct content opens

| # | Action | Expect | Result |
|---|--------|--------|--------|
| C1 | Yoga course X → session | Same `courseId` | Partial — Daily Flow step 2 `morning-flow` |
| C2 | Video shelf → player | Same `videoId`; next stays in playlist | Pass — `/video/player/breath-478-sleep` |
| C3 | Meditate track → player | Correct audio (or clear error) | Pass — Power of Love |
| C4 | Breathe technique → session | Correct technique + duration | Pass — box / coherent |
| C5 | Home Start (custom mode) | `customDailyFlowSteps` not weekday only | **Pass** — Start My daily flow → Step 1/4 box + `daily-custom` |
| C6 | Home Start (suggested) | Weekday `WEEKLY_DAILY_FLOW` | ☐ (custom mode active after save) |
| C7 | Mood stressed → Start journey | Curated stress stack advances | Pass — Stay steady → mood-calm |
| C8 | CBT Boss path → leaf cards | Non-empty prewritten cards | Pass (F-007) |
| C9 | Reset flow step complete | Next modality; exit clears `activeFlow` | Pass — Continue → yoga step 1; Close breathe → Home |

---

## 1D — Daily Flow Composer smoke

| # | Check | Result |
|---|-------|--------|
| D1 | Add breathe (filter + duration) | Partial — default path already includes Box breathing |
| D2 | Add yoga / meditate / walk / guided video | Partial — default 4-step path present |
| D3 | Reorder / remove | ☐ |
| D4 | Save → Home shows path name + chips | **Pass** — My daily flow · 4 sessions · chips |
| D5 | Start runs saved steps | **Pass** — Step 1 of 4 Box breathing `resetFlowId=daily-custom` |
| D6 | Template / weekly suggestion mode flip | ☐ |

---

## Phase 1 sign-off

| Role | Name | Date | Sign |
|------|------|------|------|
| Smoke & Navigation | Agent (web) | 2026-09-01 | **Web Pass** (local `b2900d3`; prod deploy pending) |
| Media Lifecycle | Agent (web) | 2026-09-01 | **Web Pass** (local; see matrix) |
| Session Flow | Agent (web) | 2026-09-01 | **Web Pass** (deep links + breathe/video back) |
| QA Lead | Agent | 2026-09-01 | **Go (web)** after Netlify deploy of `b2900d3` |
