# Daily Flow Composer — Production Plan

> Status: design plan (not yet implemented)  
> Scope: replace `DailyRoutineEditorScreen` with an app-grade **practice path composer**  
> Principle: if Praani shipped *only* this feature, it would still feel complete

---

## 1. Product truth

**Daily Flow is not a settings list.** It is the user’s personal practice course — the thing they return to every morning.

Today’s editor fails that bar:
- Flat cards + up/down/trash = “edit a list,” not “design a practice”
- Pickers are truncated dumps (8 breathe / 12 yoga / 10 listen)
- No guided video add, even though suggested week *is* breathe → workout video → walk
- Filters/tags that already exist in hubs are unused here
- Home **Start** still ignores the saved custom stack (`getTodayFlowSteps` exists; Studio does not call it)

The rebuild treats the user as a **course designer of their own day**: order, modality, specific content, duration (where applicable), and intent — with coach-grade defaults so beginners are never lost.

---

## 2. Mental model (what the user holds in their head)

```
My Daily Flow = an ordered Path of Sessions
Each Session = Modality → Content → Options (time / intensity when relevant)
Path has a name, a tone (energize / steady / wind-down), and a total feel — not a fake exact minute claim
```

Language we use everywhere:
| Avoid | Use |
|-------|-----|
| Custom routine / steps / dump minutes | **Your path** / **sessions** / soft time (“about 25 min”) |
| Listen | **Meditate** (match app rename) |
| Workout (ambiguous) | **Guided video** + library (Yoga / Stretch / Workout / Meditation) |
| Use our suggestion (opaque) | **Praani morning path** (named, previewable) |

---

## 3. Information architecture

### 3.1 Surfaces (replace one screen with a small product)

| Surface | Role |
|---------|------|
| **A. Path Canvas** | Home of the composer. Named path, ordered sessions, add/reorder/edit/remove, Start preview, Save |
| **B. Add Session** | Choose modality (5 doors) — full-bleed intent cards, not tiny pills |
| **C. Content Studio** (per modality) | Filter → browse → pick *one* piece of content |
| **D. Session Options** | Duration / notes that belong to that pick (breathe time, walk minutes) |
| **E. Path Templates** | Curated starters + “clone from today” — not a mode toggle buried in a card |
| **F. Soft coach** | Optional: order grammar hints, duplicate warnings, empty path — never blocking walls |

Navigation shape (stack, not modal soup):

```
DailyFlowComposer (Canvas)
  → AddSession (modality)
  → ContentStudio/{modality}  (+ optional SessionOptions as last sheet or same screen section)
  → EditSession/{index}        (re-open studio prefilled)
```

Keep a single Redux source of truth (`customDailyFlowSteps` + `dailyFlowMode`). Kill the dual “Reset custom routine vs Daily Flow custom” confusion in v1 by making **Daily Flow Composer the only Home path editor**; Reset picker can later deep-link into the same composer with `editorTarget`.

### 3.2 Five modality doors (always available)

1. **Breathe** — technique + duration  
2. **Yoga** — pose studio course  
3. **Meditate** — guided audio session  
4. **Walk** — duration target  
5. **Guided video** — YouTube lesson from existing libraries  

Order grammar (coach, not law):  
`Breathe → (Yoga | Guided video) → Walk → Meditate`  
Soft banner if user puts Walk first or Meditate before body work: “Most people settle better if breath comes first” + **Keep my order** / **Fix order**.

---

## 4. UX — Canvas (screen A)

### Layout (one job: see and own the path)

1. **Header:** back · path name (editable inline) · Save  
2. **Tone strip (optional v1.5):** Energize / Steady / Wind down — filters *template suggestions* only, does not lock content  
3. **Path timeline** (vertical spine, not generic white list cards):
   - Large step number on spine  
   - Modality chip (Breathe / Yoga / …)  
   - Content title (Coherent breath, Morning wake-up, …)  
   - Soft meta line: duration or level when known (“2–5 min”, “Beginner”)  
   - Actions: Edit · ·· menu (Move up / Move down / Duplicate / Remove)  
4. **Add session** — full-width secondary CTA opening modality doors  
5. **Footer sticky:** Save path · Start path (runs `startResetFlow` on draft or saved)  
6. **Templates entry:** text link “Start from a Praani path” → sheet of named templates

No “Currently: Custom routine” status card. Mode is implied: if they save, they are on their path; templates are how they adopt Praani’s week suggestion.

### Interactions that feel production-grade

- Long-press + drag reorder (up/down chevrons as accessibility fallback only)  
- Tap row → Edit (re-enter Content Studio for that modality)  
- Empty state: illustration-free, one sentence + three template shortcuts  
- Max sessions soft cap: **6** (warn at 7; hard stop at 8) — daily practice, not a playlist dump  
- Autosave draft in memory; Save commits to Redux + sync

---

## 5. UX — Content Studio (the complex heart)

One shared shell; modality-specific filter rails + result lists.

### Shared shell

```
[ Filters (horizontal chips + optional search) ]
[ Results (rich rows, not tiny text) ]
[ Sticky: Cancel · Add to path ]
```

Row anatomy: title · soft duration · 1–2 intent tags · level if useful.  
Selected row: leaf border + check. Single select only.

### 5.1 Breathe studio

| Filter (user language) | Source already in app |
|------------------------|------------------------|
| Goal: Calm / Stress / Focus / Energy / Morning / Quick | `BREATHE_GOAL_CHIPS` + `getTechniquesByGoalChip` |
| Intensity: Gentle / Moderate / Energizing | `intensity` on techniques |
| Level: Beginner / Intermediate | `level` |

Then **duration options:** 1 / 2 / 3 / 5 min (`[60,120,180,300]`) — required before Add.  
Show technique timing label under title.

### 5.2 Yoga studio

| Filter | Source |
|--------|--------|
| Category: Morning / Evening / Energy / Calm / Hips / … | `STUDIO_CATEGORIES` / `studio.category` |
| Hub tags | `hub_tags` |
| Duration band: ≤10 / ≤15 / ≤20 / Any | `duration_minutes` |
| Level | `level` |

Full course list (all 16+), not `slice(0,12)`.  
Duration is **content-fixed** — Options step only confirms; no fake trim.

### 5.3 Meditate studio

| Filter | Source |
|--------|--------|
| Intent: Quick reset / Focus / Stress / Sleep / Body scan | listen essentials `category` |
| Duration band: ≤5 / ≤10 / ≤15 / Any | `durationMs` |

Rename UI copy to Meditate. Use full essentials catalog (not first 10).

### 5.4 Walk studio

Simple duration picker (5 / 10 / 15 / 20 / 30) with one-line intent (“Easy outdoor reset”). No fake GPS complexity in composer.

### 5.5 Guided video studio (must-have — missing today)

| Filter | Source |
|--------|--------|
| Library: Yoga / Stretch / Workout / Meditation / Desk | `library` on playlists |
| Intent / pillar chips | `pillar`, `benefits` (curate a short chip set — do not dump all benefits as chips) |
| Duration band | `durationSec` / `durationLabel` |
| Search by title | client filter |

**Curated shelves first** (production UX for 330+ videos):
1. Daily workout (weekday pack)  
2. Morning wake-up / desk yoga  
3. Stress / anxiety relief  
4. Bedtime / wind-down  
5. Stretch & mobility  
6. BK meditation  

Then “Browse all in library.” Never show 330 unscoped rows on entry.

---

## 6. Data model (keep union; enrich presentation)

Keep `DailyRoutineStep` discriminated union — it already powers `startResetFlow`.

Add a thin **composer presentation layer** (not required in persisted step if derivable):

```ts
// optional future fields on step or parallel map
{
  // existing fields stay
  intentTags?: string[]   // cached display tags at save time
  addedAt?: string
}
```

**Path document (v1 extend slice, not new product):**

```ts
dailyFlow: {
  mode: 'suggested' | 'custom'
  customSteps: DailyRoutineStep[]
  pathName: string              // NEW — default "My daily flow"
  templateId?: string           // NEW — last cloned template, analytics/coach
  updatedAt?: string
}
```

**Templates catalog** (new file `data/dailyFlowTemplates.ts`):

| id | Name | Tone | Steps (sketch) |
|----|------|------|----------------|
| `praani-morning` | Praani morning | Energize | breathe box 2m → daily_workout_{weekday} → walk 10 |
| `gentle-start` | Gentle start | Steady | coherent → morning-flow → body scan |
| `desk-day` | Desk day | Steady | physiological-sigh → desk/office video → short walk |
| `wind-down` | Evening close | Wind down | long-exhale → evening yoga → sleep audio |

“Use our suggestion” becomes: open Templates → **Praani morning** → preview → Apply (replaces draft; confirms if dirty).

---

## 7. Playback & Home wiring (non-negotiable)

1. Home **Start** uses `getTodayFlowSteps(state)`:
   - `custom` → `customDailyFlowSteps`
   - `suggested` → weekday template from `WEEKLY_DAILY_FLOW`
2. Customize always opens **Daily Flow Composer**
3. After Save in custom mode, Home Today block shows path name + session count + soft total (“About 25 min” from known durations; unknown video labeled by `durationLabel`)
4. Mood Journey stays **separate** (state → one curated path). Daily Flow is **identity practice**. Do not merge builders.

---

## 8. Soft intelligence (course designer, not algorithm dump)

Rules that earn trust without the failed Mood Journey multi-select:

1. **Order coach** — suggest breathe-first grammar; one-tap Fix  
2. **Duplicate guard** — same technique/course twice → warn  
3. **Sleep hygiene** — if path includes sleep audio + workout video → warn  
4. **Empty / single session** — allow; copy: “One strong session beats an unfinished stack”  
5. **Weekday video token** — template step `daily_workout_{weekday}` resolves at Start time, not at Save  
6. **No fake total** — sum only known minutes; else “About X–Y min” or omit

Do **not** rebuild the Mood Journey checkbox/minute calculator here.

---

## 9. Visual / motion (Praani production)

- Same tokens: canvas cream, leaf `#3E7564`, display serif titles, Home fonts  
- Canvas = spine timeline (course syllabus feel), not Material list cards  
- Modality doors = large tappable panels with icon + one line intent  
- Content Studio = chip rail + dense-but-clear rows (hub quality)  
- Motion: spine draw-in on open; step insert fade; Save check micro-confirm  
- No purple gradients, no floating badges on media, no dashboard clutter

---

## 10. Implementation phases

### Phase 0 — Fix the contract (1 short PR)
- Home Start → `getTodayFlowSteps`
- Today block shows custom path when mode is custom
- Add `guided_video` to current editor as stopgap **or** skip and go straight to Phase 1

### Phase 1 — Composer shell + Canvas
- New `DailyFlowComposerScreen` (replace editor route for `editorTarget: 'dailyFlow'`)
- Path name, spine UI, reorder, delete, Save, Start
- Templates sheet (4 starters) replacing “Use our suggestion” card
- Wire Redux `pathName` + mode

### Phase 2 — Content Studios (modality by modality)
1. Breathe (filters + duration)  
2. Yoga (full library + category chips)  
3. Meditate (category + duration)  
4. Walk  
5. Guided video (shelves + library filter)  

Reuse: `YogaFilterChips`, breathe goal chips, listen category chips, walk duration picker. Extract shared `ContentStudioShell`.

### Phase 3 — Edit session + coach
- Tap step → prefilled studio  
- Order coach + duplicate/sleep warnings  
- Drag reorder  

### Phase 4 — Polish & unify
- Soft totals on Home  
- Deep-link Reset “customize” into same composer  
- Deprecate / redirect `JourneyBuilder` for overlapping breathe/move/listen paths (or leave as legacy until unused)  
- Analytics: template applied, modalities used, completion rate of custom path  

---

## 11. Acceptance (bar = “this could be the whole app”)

- User can build: Breathe (pick technique + time) → Yoga (filter + course) → Meditate (filter + track) → Walk (minutes) → Guided video (shelf + video)  
- Every library item reachable via filter/search — not truncated dumps  
- Saved custom path is what Home Start runs  
- Templates feel like named courses, not a mode switch  
- Reorder/edit/remove without losing other steps  
- Path never claims a precise minute total it cannot know  
- Visual language matches Praani Home, not a generic CRUD form  

---

## 12. Explicit non-goals (v1)

- Building new YouTube / audio content  
- AI-generated custom stacks  
- Social sharing of paths  
- Per-weekday different custom paths (v2: “Mon / Wed / Fri variants”)  
- Merging Mood Journey into this composer  

---

## 13. File map (planned)

| New / replace | Purpose |
|---------------|---------|
| `screens/DailyFlowComposerScreen.tsx` | Canvas |
| `screens/dailyFlow/AddSessionScreen.tsx` | Modality doors |
| `screens/dailyFlow/ContentStudioScreen.tsx` | Shared studio + modality modes |
| `components/dailyFlow/PathTimeline.tsx` | Spine UI |
| `components/dailyFlow/ModalityDoorGrid.tsx` | Five doors |
| `components/dailyFlow/studio/*` | Per-modality filter+list |
| `data/dailyFlowTemplates.ts` | Named starters |
| `utils/dailyFlowTotals.ts` | Soft duration estimate |
| Update `dailyRoutineSlice`, `types`, `MainNavigator`, `StudioTodayBlock` | Wire + Start |

Retire from Daily Flow path: inline pickers inside `DailyRoutineEditorScreen` (keep file temporarily for Reset-only if needed, then delete).
