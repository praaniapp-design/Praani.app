# Phase 1 — Basic smoke checklist

**Goal:** Ship blockers only — back stack, media stop, correct content opens.  
**Exit:** P0 = 0 on this checklist for ship platforms.

Mark: `Pass` / `Fail` / `Blocked` / `N/A`  
Log Failures in [findings-log.md](./findings-log.md).

---

## 1A — Navigation / back

For each row: open from Home (or noted entry) → exercise → header back → (Android) hardware back.

| # | Screen / flow | Header back | Hardware back | No orphan route | Result | Notes |
|---|---------------|-------------|---------------|-----------------|--------|-------|
| N1 | BreathingScreen → TechniqueDetail → Session | | | | | |
| N2 | YogaHome → Explore → CourseDetail → GuidedSession | | | | | |
| N3 | MeditoHome → track → MeditoPlayer | | | | | |
| N4 | WalkHome → WalkSession | | | | | |
| N5 | Sounds (SoundTherapy) play → leave tab | | | | | |
| N6 | GuidedVideoHome → Player | | | | | |
| N7 | MoodJourney → Start path / first step | | | | | |
| N8 | CbtJourneyHub → Play → cards → Done | Pass (web) | — | Pass | Web smoke `d123f2e`: Boss path → repair cards. Done click not re-verified after cards (automation interrupt). |
| N9 | DailyFlowComposer → Add → Studio → back to composer | | | | | |
| N10 | DailyFlowComposer Save → Home | | | | | |
| N11 | HabitsHome → AddHabit → back | | | | | |
| N12 | CheckIn long form → back | | | | | |
| N13 | Deep link `clear-head` | | | | | |
| N14 | Deep link `mood-journey` | | | | | |
| N15 | Deep link `daily-flow` | | | | | |
| N16 | Deep link `video/player/:videoId` | | | | | |
| N17 | Tab switch while session stack open | | | | | Document actual behavior |

---

## 1B — Media must stop (P0 if Fail)

Full matrix: [media-stop-matrix.md](./media-stop-matrix.md)

Minimum sign-off:

| Surface | Back stops | Tab away stops | Start other modality stops | Result |
|---------|------------|----------------|----------------------------|--------|
| MeditoPlayer (main + ambient) | | | | |
| SoundTherapy | | | | |
| BreathingSession (cues + bg music) | | | | |
| GuidedVideoPlayer | | | | |
| WalkSession (no ghost timers) | | | | |

---

## 1C — Correct content opens

| # | Action | Expect | Result |
|---|--------|--------|--------|
| C1 | Yoga course X → session | Same `courseId` | |
| C2 | Video shelf → player | Same `videoId`; next stays in playlist | |
| C3 | Meditate track → player | Correct audio (or clear error) | |
| C4 | Breathe technique → session | Correct technique + duration | |
| C5 | Home Start (custom mode) | `customDailyFlowSteps` not weekday only | |
| C6 | Home Start (suggested) | Weekday `WEEKLY_DAILY_FLOW` | |
| C7 | Mood stressed → Start journey | Curated stress stack advances | |
| C8 | CBT Boss path → leaf cards | Non-empty prewritten cards | Pass (web) |
| C9 | Reset flow step complete | Next modality; exit clears `activeFlow` | |

---

## 1D — Daily Flow Composer smoke

| # | Check | Result |
|---|-------|--------|
| D1 | Add breathe (filter + duration) | |
| D2 | Add yoga / meditate / walk / guided video | |
| D3 | Reorder / remove | |
| D4 | Save → Home shows path name + chips | |
| D5 | Start runs saved steps | |
| D6 | Template / weekly suggestion mode flip | |

---

## Phase 1 sign-off

| Role | Name | Date | Sign |
|------|------|------|------|
| Smoke & Navigation | | | |
| Media Lifecycle | | | |
| Session Flow | | | |
| QA Lead | | | |
