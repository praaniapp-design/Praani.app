# R2 — Dead code and reachability

**Agent:** Route & Reachability Auditor  
**Prerequisite:** R1 complete

## Orphan routes (no Studio home entry)

| Route | Deep link | Decision | In-app entry after fix |
|-------|-----------|----------|------------------------|
| `CheckIn` | `/checkin` | **Wire** | Studio mood strip → CheckIn |
| `HomeExplore` | `/explore` | Deep-link only | Document |
| `PoseLibrary` | `/yoga/poses` | **Wire** | YogaHome link |
| `YogaSessionBuilder` | `/yoga/builder` | Deep-link only | Document |
| `DailyResetPicker` | `/reset` | Deep-link only | Document |
| `DailyRoutineEditor` | `/reset/edit` | Deep-link only | Document |
| `JourneyBuilder` | `/journey/builder` | Deep-link only | Document |

## Unwired home concepts

Exclude from `tsconfig.json` (not shipped): all under `screens/Home/concepts/` except `HomeConceptStudio.tsx`.

## Dead components (zero imports)

Remove files listed in route audit §6 (19 components under `components/home/*`, `components/medito/ExtendedLibrarySection.tsx`, etc.).

## Checklist

| # | Task | Status |
|---|------|--------|
| R2.1 | Wire CheckIn from `StudioMoodCheckIn` | Done |
| R2.2 | Wire PoseLibrary from `YogaHomeScreen` | Done |
| R2.3 | Exclude alternate home concepts from tsconfig | Done |
| R2.4 | Delete dead exported components | Done |
| R2.5 | Re-run typecheck + lint; record delta vs baseline | Done |

## Exit

- [x] CheckIn reachable in-app
- [x] PoseLibrary reachable from Yoga hub
- [x] Alternate home TS errors eliminated (exclude or delete)
- [x] Dead component files removed
