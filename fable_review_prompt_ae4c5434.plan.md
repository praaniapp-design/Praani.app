---
name: Fable Review Prompt
overview: Create `FABLE-REVIEW-PROMPT.md` at the project root — a comprehensive, multi-persona review brief for Claude Fable with full repo-read instructions, screen inventory, known risk areas, and an enterprise-grade output format.
todos:
  - id: write-prompt-header
    content: "Write Section 1–2: mission, quality bar, six persona mandates with file lists"
    status: completed
  - id: write-screen-inventory
    content: "Write Section 3: full navigation tree, screen table with paths and copy sources"
    status: completed
  - id: write-audit-playbook
    content: "Write Section 4–5: content audit checklist, pre-flagged issues, session placement rubric"
    status: completed
  - id: write-enterprise-framework
    content: "Write Section 6–7: enterprise scoring matrix, output format, read order, run instructions"
    status: completed
isProject: false
---

# Fable Enterprise Wellness Review Prompt

## Deliverable

A single markdown file at **[FABLE-REVIEW-PROMPT.md](FABLE-REVIEW-PROMPT.md)** that you paste (or attach) when opening a Claude Fable session with the full `heylinda-app` repo. The prompt assumes Fable can read the codebase directly and tells it exactly what to read, in what order, and how to report findings.

---

## Document Structure (7 sections)

### 1. Mission and quality bar

- **Product**: Hey Linda — desk wellness studio (Yoga, Breathe, Listen/Meditation, Sound) built on Expo 54 / React Native, targeting professionals who need 2–45 minute resets.
- **Vision**: Elevate from open-source meditation app to **studio-grade enterprise wellness** — polish comparable to Anthropic/Calm/Headspace product quality: intentional copy, clinically responsible guidance, cohesive visual system, frictionless flows, trustworthy science claims.
- **Review scope**: Entire app (~43 screens, 4 modalities, onboarding → session → completion → progress).
- **Explicit non-goals**: Do not rewrite code; produce an actionable audit document the team can prioritize.

### 2. Six reviewer personas (Fable wears all hats)

Each persona gets a **mandate**, **focus files**, and **pass/fail criteria**:

| Persona | Primary mandate | Key files to read |
|---------|-----------------|-------------------|
| **Front-end designer** | Visual hierarchy, spacing, typography, dark-hub consistency, modality theming, illustration quality | [`constants/AppTheme.ts`](constants/AppTheme.ts), [`constants/HomeTypography.ts`](constants/HomeTypography.ts), modality themes, [`components/home/`](components/home/), [`components/yoga/`](components/yoga/), [`components/breathing/`](components/breathing/) |
| **UI/UX designer** | Information architecture, navigation depth, cognitive load, empty states, accessibility, paywall friction, PWA vs native parity | [`navigation/MainNavigator.tsx`](navigation/MainNavigator.tsx), [`navigation/BottomTabNavigator.tsx`](navigation/BottomTabNavigator.tsx), all hub + session screens under [`screens/`](screens/) |
| **Certified yoga trainer (RYT-500 lens)** | Pose sequencing safety, hold times, transitions, contraindications, bilateral cues, desk-chair appropriateness | [`data/yoga/normalized_poses.json`](data/yoga/normalized_poses.json), [`data/yoga/flagship-courses.ts`](data/yoga/flagship-courses.ts), [`engine/posePathPlanner.ts`](engine/posePathPlanner.ts), [`screens/GuidedSessionScreen.tsx`](screens/GuidedSessionScreen.tsx), [`utils/yogaSessionCoaching.ts`](utils/yogaSessionCoaching.ts) |
| **Breathwork / pranayama instructor** | Timing accuracy, safety notes, naming (e.g. "Balanced breath" vs alternate nostril), program order, dizziness guidance | [`data/breathingTechniques.ts`](data/breathingTechniques.ts), [`docs/breathe-cto-brief.md`](docs/breathe-cto-brief.md), [`components/breathing/BreathingExercise.tsx`](components/breathing/BreathingExercise.tsx) |
| **Listen / meditation guide** | Session discovery, player UX, essentials vs Medito library coherence, background sounds | [`data/listen-essentials.json`](data/listen-essentials.json), [`constants/ListenLibraryCopy.ts`](constants/ListenLibraryCopy.ts), [`screens/MeditoPlayerScreen.tsx`](screens/MeditoPlayerScreen.tsx) |
| **E2E UX tester** | Walk every critical path; flag dead ends, wrong recommendations, broken deep links, gesture-back on locked sessions | [`utils/wellnessRecommender.ts`](utils/wellnessRecommender.ts), [`utils/resetFlowNavigation.ts`](utils/resetFlowNavigation.ts), [`navigation/LinkingConfiguration.ts`](navigation/LinkingConfiguration.ts) |

Include a mermaid flow diagram for the review paths:

```mermaid
flowchart TD
  onboarding[Onboarding] --> home[Home Editorial]
  home --> checkin[CheckIn]
  home --> reset[DailyResetPicker]
  home --> yoga[YogaHome]
  home --> breathe[BreathingScreen]
  home --> listen[MeditoHome]
  home --> sound[SoundTherapy]
  checkin --> session[Any Session Screen]
  reset --> breatheSession[BreathingSession]
  reset --> yogaSession[GuidedSession]
  reset --> listenPlayer[MeditoPlayer]
  yogaSession --> complete[SessionCompleteStudio]
  breatheSession --> complete
  listenPlayer --> complete
  complete --> stats[Stats Progress]
```

### 3. Complete screen and navigation inventory

Embed the full navigation tree (from exploration) so Fable knows every route:

- **Root**: OnboardingGate → OnboardingFlow OR MainNavigator
- **Bottom tabs**: Home, Sound, Progress, Profile
- **Main stack modals**: 20+ screens (Breathe, Yoga, Listen, CheckIn, Daily Reset, etc.)
- **Deep links**: [`navigation/LinkingConfiguration.ts`](navigation/LinkingConfiguration.ts) — note gaps (Sound, CheckIn, DailyReset not linked)

For each screen, list: file path, user purpose, entry points, exit/completion behavior, and **copy sources** (inline vs data file).

### 4. Content audit playbook (typos, wrong guidance, logic)

Instruct Fable to systematically audit:

**Copy and typos**
- All user-facing strings in [`screens/`](screens/), [`constants/ListenLibraryCopy.ts`](constants/ListenLibraryCopy.ts), [`data/resetProtocols.ts`](data/resetProtocols.ts), [`utils/homePrescription.ts`](utils/homePrescription.ts), [`utils/greeting.ts`](utils/greeting.ts)
- Marketing/science claims (e.g. `"90-second cortisol reset"` in [`utils/wellnessRecommender.ts`](utils/wellnessRecommender.ts))

**Yoga guidance accuracy** (pre-flagged issues to validate and expand)
- 563 poses in `normalized_poses.json` with **no contraindications**, **no Sanskrit names**, **no breath_cue** populated
- Descriptions contain strong medical claims (arthritis, organ "exercise", osteoporosis) — legal/clinical risk
- Only 159/563 poses have Pocket Yoga illustrations; rest may fallback to `neutral.png`
- HF import may have image/name mismatches (see [`pose-pocketyoga-import-report.txt`](pose-pocketyoga-import-report.txt))
- Live coaching defaults to `"Breathe slowly and naturally."` when `transition_note` absent
- `modifications` (easier/standard/harder) never populated despite UI support

**Breathing accuracy**
- 10 visible + 4 hidden techniques in [`data/breathingTechniques.ts`](data/breathingTechniques.ts)
- `"alternate-nostril"` displayed as **"Balanced breath"** — verify teaching intent
- Time-boxed loop model (not breath-count) per [`docs/breathe-cto-brief.md`](docs/breathe-cto-brief.md)
- Hidden techniques (kapalabhati, sitali) — confirm production gating

**Logic and recommendation bugs**
- Check-in → recommendation matrix in `wellnessRecommender.ts` (hour-based branches, stress thresholds)
- Daily prescription in [`utils/homePrescription.ts`](utils/homePrescription.ts) vs time-of-day phases
- Reset protocol step order in [`data/resetProtocols.ts`](data/resetProtocols.ts)
- Yoga sequence safety in [`engine/posePathPlanner.ts`](engine/posePathPlanner.ts) (backbend neutralization)
- Session timer / bilateral side-switch in [`engine/sessionClock.ts`](engine/sessionClock.ts)
- Billing preview mode (`EXPO_PUBLIC_BILLING_DISABLED=true`) masking paywall UX

### 5. Session structure and placement review

Dedicated rubric for **how sessions are built and surfaced**:

- **Home prescription hero**: Is the daily pick appropriate for morning/afternoon/evening/night?
- **Course catalog**: ~30 public courses in [`data/yoga/canonical-catalog.ts`](data/yoga/canonical-catalog.ts) vs generated recipes — quality variance
- **Flagship vs auto-generated**: Compare hand-written `transition_note` in [`data/yoga/flagship-courses.ts`](data/yoga/flagship-courses.ts) vs generic `"Flow transition"` from [`engine/catalogBuilder.ts`](engine/catalogBuilder.ts)
- **Hold durations**: [`data/yoga/duration-policy.ts`](data/yoga/duration-policy.ts) — too short/long for difficulty?
- **Daily reset stacks**: breathe → yoga → listen ordering and duration buckets (5/10/20/45 min)
- **Breath programs**: Morning clarity, deep calm, focus sprint sequencing
- **Office chair flows**: [`data/yoga/office-chair-courses.ts`](data/yoga/office-chair-courses.ts) — desk realism
- **Completion UX**: [`components/premium/SessionCompleteStudio.tsx`](components/premium/SessionCompleteStudio.tsx) — mood log, next-step CTA

### 6. Enterprise elevation framework

Ask Fable to score the app 1–5 on each dimension and propose **specific** upgrades (not generic advice):

| Dimension | Current state (from codebase) | Enterprise target |
|-----------|------------------------------|-------------------|
| Visual cohesion | Unified `AppTheme` but legacy `Colors.ts` still in tab nav | Single token system, no legacy leaks |
| Content governance | Copy scattered across 30+ files, no i18n, third-party pose text | CMS, clinician review workflow, contraindication DB |
| Safety & trust | Empty contraindications, strong unverified claims | Pose-level warnings, evidence-tier labels |
| Personalization | Check-in + hour-based rules | Adaptive plans, streak-aware prescriptions |
| Session quality | Mixed flagship/auto content | 100% hand-curated flagship tier |
| Analytics & iteration | Amplitude native-only; web no-op | Full-funnel event taxonomy |
| Accessibility | Not audited | WCAG AA, screen reader, reduced motion |
| Offline/PWA | Workbox + downloads | Seamless offline parity |
| Onboarding | 3-step minimal | Value demo + permission priming |
| Brand voice | "Desk wellness studio" | Consistent tone guide across modalities |

Reference quality bars: Calm (session polish), Headspace (onboarding), Breathly (breathe UX), Peloton (progress/streaks), Anthropic (clarity, trust, craft in every surface).

### 7. Required output format

Instruct Fable to produce a structured report with:

1. **Executive summary** (top 10 blockers vs top 10 quick wins)
2. **Findings table** per persona: `ID | Severity (P0–P3) | Screen/File | Issue | Recommendation | Effort (S/M/L)`
3. **Copy deck corrections** — exact before/after strings for typos and misleading claims
4. **Session redesign proposals** — at least 3 flagship flows rewritten (morning, stress reset, evening)
5. **Enterprise roadmap** — phased: 2-week / 1-month / 3-month
6. **Appendix**: Files read, screens not reviewed (if any), open questions

Severity definitions:
- **P0**: Safety, medical misinformation, broken core flow
- **P1**: Wrong guidance, major UX confusion, trust damage
- **P2**: Polish, placement, suboptimal sequencing
- **P3**: Nice-to-have, future enterprise features

---

## Suggested read order for Fable (included in prompt)

1. This prompt + [`README.md`](README.md) + [`constants/AppTheme.ts`](constants/AppTheme.ts)
2. Navigation: [`navigation/index.tsx`](navigation/index.tsx), [`MainNavigator.tsx`](navigation/MainNavigator.tsx), [`types.tsx`](types.tsx)
3. Home & flows: [`screens/Home/concepts/HomeConceptEditorial.tsx`](screens/Home/concepts/HomeConceptEditorial.tsx), [`utils/homePrescription.ts`](utils/homePrescription.ts), [`data/resetProtocols.ts`](data/resetProtocols.ts)
4. Yoga deep dive: `normalized_poses.json` (sample 50 poses across difficulties), `flagship-courses.ts`, `GuidedSessionScreen.tsx`
5. Breathe deep dive: `breathingTechniques.ts`, `BreathingSessionScreen.tsx`, `docs/breathe-cto-brief.md`
6. Listen: `listen-essentials.json`, `MeditoPlayerScreen.tsx`
7. Progress/Profile: `Stats/index.tsx`, `Profile/index.tsx`, `Onboarding/index.tsx`, `CheckIn/index.tsx`
8. Engine/tests: `sessionClock.ts`, `wellnessRecommender.ts`, `__tests__/` for expected behavior

---

## How to run the review (instructions block in prompt)

```text
1. Open heylinda-app repo in Cursor with Claude Fable
2. Paste: "Read FABLE-REVIEW-PROMPT.md and execute the full review"
3. Optional: run `npm run web` and spot-check Home, Yoga session, Breathe session
4. Request the output format from Section 7 as the final deliverable
```

---

## Implementation note

After plan approval, write the full ~800–1200 line `FABLE-REVIEW-PROMPT.md` with all sections above fully expanded (not stubs). The file will be self-instructing for Fable with repo-relative paths throughout.
