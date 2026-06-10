# Hey Linda Breathe — CTO Product Brief

**Purpose:** What the user sees, hears, and feels today; exact timing per exercise; audio system; where UX lags vs a polished standalone breath app.

**Scope:** Breathe modality only (hub → detail → session → completion), plus Profile settings and cross-app entry points.

---

## 1. Executive summary

Hey Linda Breathe is a **10-technique visible catalog** (4 hidden Tier C techniques retained in data for future use) with hub browse, technique detail, immersive dark session player (Skia orb + phase colors), multi-step programs, favorites, paywall wiring, and integration with Home / Daily Reset / Check-in.

**Session model:** Time-boxed (user picks 1 / 2 / 3 / 5 min). The app loops inhale → hold → exhale → hold until the timer ends — not “complete N breaths then stop.”

**Audio:** Fixed voice pack (`inhale.mp3`, `exhale.mp3`, `laurahold.mp3` for hold, plus specialty clips). Profile offers **Voice · Bells · Off** — no Laura/Paul choice. `resolveAudioForPhase` guards against wrong words.

**Strength vs competitors:** Curated visible roster, programs, ecosystem wiring, premium visuals.

**Gaps vs best-in-class (e.g. Breathly):** Specialty voice clips need professional recording; no custom ratios; settings buried in Profile.

---

## 2. User journey — UI/UX screen by screen

### Entry points (how users reach Breathe)

| Source | What user taps | Lands on |
|--------|----------------|----------|
| Home modality tile | Breathe | Hub |
| Home quick-start chips (4 of 8) | Preset breathe sessions | Session directly |
| Check-in / wellness prescription | Mood-based recommendation | Session |
| Daily Reset / custom routine | Breathe step in stack | Session (+ step nav bar) |
| Medito home | Link to Breathe | Hub |
| Deep link | `/breathe`, `/breathe/technique/:id`, `/breathe/:techniqueId` | Hub / detail / session |

### A. Breathe hub — `screens/BreathingScreen.tsx`

| UI block | User experience |
|----------|-----------------|
| Top bar | Back + “Breathe” title |
| **Hub hero** | Cover image + positioning copy |
| **How it works** | Collapsible 3 bullets: follow the ring, nose breathing, stop anytime |
| **Quick starts** (3) | Physiological sigh 60s · Box 2 min · 4-7-8 2 min — tap → session immediately |
| **Goal chips** | All / Calm / Focus / Energy / Morning / Quick — filters carousel |
| **Breath programs** (3) | Multi-technique cards — tap starts step 1 (hidden techniques excluded) |
| **Start here** | Coherent · Long exhale · Diaphragmatic |
| **Intermediate / Advanced** | Ujjayi · Alternate nostril · Deep-calm / Bhramari · Lion's breath |
| **Saved** | Favorites carousel (if any) |
| **All techniques** | Full scrollable list rows (visible only) |
| **Lock state** | Paywall wiring remains; **all 10 visible techniques are free** until product re-enables gating |

### B. Technique detail — `screens/BreathingTechniqueDetailScreen.tsx`

| UI block | User experience |
|----------|-----------------|
| Hero image | Technique cover art |
| Member lock badge | If not entitled |
| Level pill + timing label | e.g. “Beginner · 4-4-4-4” |
| **Phase preview bar** | Proportional colored segments with second labels |
| Copy | Name, benefit, use-when, description |
| Safety / pro tip cards | When defined |
| **Duration picker** | 1 / 2 / 3 / 5 min |
| Favorite heart | Toggle saved |
| **Start** CTA | Opens session |

### C. Session — `screens/BreathingSessionScreen.tsx` + `BreathingExercise.tsx`

| Phase | UI/UX |
|-------|-------|
| **Pre-countdown** (optional) | Full-screen “Relax” + 3-2-1; skippable via Profile |
| **Running** | Dark immersive background; Skia orb; phase label + countdown; progress line; pause/resume |
| **Per phase** | Voice/bell cue (if enabled) + vibration (if enabled) |
| **Complete** | SessionCompleteStudio: mood check-in, streak, restart, Done |
| **Program / reset** | Eyebrow “Step X of Y”; auto-advance or reset flow nav bar |

### D. Profile — Breathe settings

| Setting | Options | Default |
|---------|---------|---------|
| Guided cues | Voice · Bells · Off | Voice |
| Phase vibration | On / Off | On |
| Session countdown | On / Off | On |

---

## 3. Session duration options

User-selectable: **60s · 120s · 180s · 300s**. Default per technique varies (most **120s**; quick techniques **60s**).

**Cycles in session** = `round(sessionSeconds × 1000 / sum(phaseMs))`.

---

## 4. Visible catalog (10) + hidden Tier C (4)

Four internal slots: **Inhale · Hold · Exhale · Hold**. Zero-second slots are skipped.

### Tier A — visible, free anchor (3)

| ID | Name | Phase seconds (in / hold / out / hold) | Cycle | Default session |
|----|------|----------------------------------------|-------|-----------------|
| `box` | Box breathing | 4 / 4 / 4 / 4 | 16s | 2 min |
| `physiological-sigh` | Physiological sigh | 1.2 / 1.2 / 5.5 / — | 7.9s | 1 min |
| `coherent` | Coherent breath | 5.5 / — / 5.5 / — | 11s | 2 min |

### Tier B — visible, free for now (7)

`deep-calm`, `long-exhale`, `diaphragmatic`, `ujjayi`, `alternate-nostril`, `bhramari`, `lions-breath`

### Tier C — hidden (not in hub, programs, or deep links)

| ID | Reason |
|----|--------|
| `kapalabhati` | 0.5 s phases — voice cue every second |
| `pursed-lip` | 2 s inhale — rushed cue |
| `sama-vritti` | Duplicate of box/coherent |
| `sitali` | Shared cover image |

### Custom-label techniques (visible)

| ID | Phase labels | Phase seconds | Cycle | Default | Audio per phase |
|----|--------------|---------------|-------|---------|-----------------|
| `physiological-sigh` | Inhale · Inhale more · Sigh out | 1.2 / 1.2 / 5.5 / — | 7.9s | 1 min | inhale · inhale · sighOut · — |
| `bhramari` | Inhale · — · Hum | 4 / — / 6 / — | 10s | 2 min | inhale · — · hum* · — |
| `lions-breath` | Inhale · — · Ha! | 3 / — / 4 / — | 7s | 1 min | inhale · — · ha* · — |

\* Specialty clips = silence until real file confirmed in `CONFIRMED_VOICE_IDS`.

---

## 5. Sound system

**Design decision:** Fixed spoken/SFX cues per phase — no voice persona picker. Bell and Off modes for users who want non-verbal transitions.

| Mode | Inhale | Hold | Exhale | Specialty | Session end |
|------|--------|------|--------|-----------|-------------|
| Voice | inhale.mp3 | laurahold.mp3 | exhale.mp3 | sighout / hum / ha | endingbell1.mp3 |
| Bells | cuebell1 | cuebell2 | cuebell1 | cuebell1 | endingbell1.mp3 |
| Off | — | — | — | — | endingbell1.mp3 |

**Phase guard** (`utils/breatheAudioResolver.ts`): short phases play `inhale` only; 1.5–2.5 s = bell in voice mode; ≥ 2.5 s = voice if confirmed. Never fall back to `exhale` for sighOut/hum/ha.

---

## 6. Curated flows

**Quick starts:** Physiological sigh 60s · Box 2 min · 4-7-8 2 min

**Programs:** Morning clarity (~7m, includes physiological sigh) · Deep calm (~6m) · Focus sprint (~5m, uses coherent not sama-vritti)

**Monetization:** Paywall wiring intact in `contentAccess.ts`. **All 10 visible techniques are free** via `getBreatheFreeTechniqueIds()`. Hidden techniques always blocked. When Pro gating returns, split Tier A (free) vs Tier B (Pro) without changing visibility.

---

## 7. UX gaps (prioritized)

### P0
- ~~Specialty voice clips~~ — `sighout`, `hum`, `ha` wired
- ~~No breathe session history / streak~~ — logged via shared `completedSessions`
- ~~`first_breathe` badge~~ — awarded on first breathe completion
- ~~Post-session mood~~ — SessionCompleteStudio wired

### P1
- No custom breathing pattern builder
- No open-ended session
- Settings only in Profile
- No hold-phase dot animation

### P2
- BreatheMorningPlan unused on hub
- Image reuse on some techniques
- No breathe-specific onboarding

---

## 8. Key files

| Area | Files |
|------|-------|
| Data / timing | `data/breathingTechniques.ts`, `data/breathingStepMetadata.ts` |
| Session player | `components/breathing/BreathingExercise.tsx` |
| Audio | `data/breatheAudioAssets.ts`, `utils/breatheAudioResolver.ts`, `docs/breathe-audio-requirements.md` |
| Settings | `services/breathe/breatheSettings.ts`, `components/profile/BreatheSettingsSection.tsx` |
| Completion / streak | `screens/BreathingSessionScreen.tsx`, `redux/yogaSlice.ts`, `engine/streakEngine.ts` |
