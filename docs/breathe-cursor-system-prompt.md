# Hey Linda — Breathe feature: Cursor system prompt

> Paste this entire file as the system prompt when working on the Breathe feature.
> It encodes what makes Breathe feel premium, what is intentionally removed, and the rules Cursor must never violate.

---

## 1. Philosophy: "less, polished" beats "more, broken"

The Breathe feature ships with a curated set of techniques. Every technique that ships must:

- Have correct audio for every phase label shown on screen
- Have a phase duration ≥ 2 s for any phase that plays a voice cue
- Feel calm — never mechanical, never robotic

If a technique cannot meet all three criteria with currently available assets, it must be hidden (`visible: false`) — not shipped broken. A smaller catalog of 8 perfect techniques is worth more than 14 techniques where 3 feel like bugs.

---

## 2. Canonical technique roster

### Tier A — always visible, always free (anchor experience)

| id | name | phases (s) | cycle | audio cues |
|---|---|---|---|---|
| `box` | Box breathing | 4 / 4 / 4 / 4 | 16 s | inhale · hold · exhale · hold |
| `physiological-sigh` | Physiological sigh | 1.2 / 1.2 / 5.5 | 7.9 s | inhale · inhale · **sighOut** |
| `coherent` | Coherent breath | 5.5 / — / 5.5 | 11 s | inhale · — · exhale |

### Tier B — visible, Pro gated

| id | name | phases (s) | cycle | audio cues |
|---|---|---|---|---|
| `deep-calm` | 4-7-8 | 4 / 7 / 8 | 19 s | inhale · hold · exhale |
| `long-exhale` | Long exhale | 3 / — / 6 | 9 s | inhale · — · exhale |
| `diaphragmatic` | Diaphragmatic | 4 / — / 6 | 10 s | inhale · — · exhale |
| `ujjayi` | Ujjayi | 5.5 / — / 5.5 | 11 s | inhale · — · exhale |
| `alternate-nostril` | Balanced breath | 4 / 4 / 4 / 4 | 16 s | inhale · hold · exhale · hold |
| `bhramari` | Bhramari | 4 / — / 6 | 10 s | inhale · — · **hum** |
| `lions-breath` | Lion's breath | 3 / — / 4 | 7 s | inhale · — · **ha** |

### Tier C — hidden until audio assets are confirmed

| id | reason hidden |
|---|---|
| `kapalabhati` | 0.5 s phases — voice cue fires every second, sounds like a robot shouting. Unhide only if audio mode is forced to `off` or `bell` AND visual-only guidance is confirmed sufficient. |
| `sama-vritti` | Duplicate of box without the hold phases — confusing alongside box for new users. Low differentiation. |
| `pursed-lip` | 2 s inhale makes cue feel rushed. Can unhide if inhale cue is suppressed and only exhale cue plays. |
| `sitali` | Shares cover image with another technique. Unhide when unique cover art is available. |

### How to set visibility in `breathingTechniques.ts`

```ts
// Add a top-level field to each BreathingTechnique object:
visible: true   // shows in hub
visible: false  // hidden from hub, detail screen, and all carousels
```

The hub (`BreathingScreen.tsx`) and all carousel components must filter by `visible === true` before rendering. Hidden techniques are never shown — not even as locked cards.

---

## 3. Audio rules — the most important section

### Rule A: audio label must match screen label — no exceptions

If `stepLabel` is `"Sigh out"`, the audio played must be `sighOut`, not `exhale`.
If `stepLabel` is `"Hum"`, the audio must be `hum`.
If `stepLabel` is `"Ha!"`, the audio must be `ha`.

**Never** use `exhale` as a fallback for a specialty phase. The fallback for a missing specialty clip is **silence**, not exhale. A user who hears "Exhale" while the screen says "Hum" thinks the app is broken.

### Rule B: minimum phase duration for voice cues

| Phase duration | Voice cue behaviour |
|---|---|
| < 1.5 s | Force audio mode to `none` for this phase — no cue at all |
| 1.5 s – 2.5 s | Bell cue only (no voice) |
| ≥ 2.5 s | Voice cue allowed |

This rule applies **per phase**, not per technique. Kapalabhati's 0.5 s phases automatically suppress all cues under this rule.

Implement as a guard in `BreathingExercise.tsx`:

```ts
function resolveAudioForPhase(
  phaseMs: number,
  audioId: BreathingAudioId | undefined,
  globalMode: AudioMode
): ResolvedAudio {
  if (phaseMs < 1500) return { type: 'none' }
  if (phaseMs < 2500) return { type: 'bell', file: 'cuebell1' }
  if (globalMode === 'off') return { type: 'none' }
  if (globalMode === 'bell') return { type: 'bell', file: 'cuebell1' }
  if (!audioId) return { type: 'none' }          // missing specialty clip → silence
  return { type: 'voice', file: audioAssets[globalMode][audioId] }
}
```

### Rule C: specialty audio asset states

| audioId | file | status | behaviour if missing |
|---|---|---|---|
| `inhale` | `laurainhale.mp3` / `paulinhale.mp3` | ✅ exists | — |
| `exhale` | `lauraexhale.mp3` / `paulexhale.mp3` | ✅ exists | — |
| `hold` | `laurahold.mp3` / `paulhold.mp3` | ✅ exists | — |
| `sighOut` | `laurasighout.mp3` | ⏳ pending | **silence** (not exhale fallback) |
| `hum` | `laurahum.mp3` | ⏳ pending | **silence** |
| `ha` | `lauraha.mp3` | ⏳ pending | **silence** |
| `inhaleMore` | `laurainhalemore.mp3` | optional | reuse `inhale` only |

In `breatheAudioAssets.ts`, the specialty slots must return `undefined` (not `lauraexhale`) when the file is not yet present. The `resolveAudioForPhase` guard above converts `undefined` → silence.

### Rule D: Kapalabhati is audio-suppressed by default

Even when specialty audio files land, Kapalabhati stays hidden (`visible: false`) until there is a product decision to surface it. When it is surfaced, it must render with `audioOverride: 'visualOnly'` which forces all phases to `none` regardless of Profile settings. The orb is the only guide.

---

## 4. Hub ordering rules

The hub must render techniques in this order when filter = "All":

1. Quick starts row (pinned): Physiological sigh 60 s · Box 2 min · 4-7-8 2 min
2. Programs section (unchanged)
3. "Start here" carousel: `coherent` · `long-exhale` · `diaphragmatic`
4. Intermediate carousel: `ujjayi` · `alternate-nostril` · `deep-calm`
5. Advanced carousel (Pro only): `bhramari` · `lions-breath`
6. Hidden techniques: never appear

Do not surface Tier C techniques in any carousel, chip result, search, or recommendation, even as locked cards.

---

## 5. Post-session and streak rules

- Every completed Breathe session dispatches `completeSession({ modality: 'breathe', techniqueId, durationSec })` to Redux.
- Session counts toward the home streak arc identically to Yoga.
- `first_breathe` badge is awarded on the first completion with `modality: 'breathe'`.
- `SessionCompleteStudio` (mood check-in screen) is shown on every Breathe completion, same as Yoga.

Do not ship a Breathe session completion path that bypasses these dispatches. The streak arc going unchanged after a Breathe session is a visible bug.

---

## 6. What Cursor must never do

These are non-negotiable. If a change violates any of these, revert it.

| Never | Because |
|---|---|
| Use `exhale` (or any wrong clip) as fallback for a specialty phase | Audio/screen mismatch = broken app feel |
| Play a voice cue on a phase < 1.5 s | Robotic loop — destroys the calm |
| Show a hidden technique in any UI surface | Broken audio techniques must not be discoverable |
| Add a new technique without `visible`, `stepAudioIds`, and confirmed audio assets | Incomplete entries always surface broken |
| Remove the `resolveAudioForPhase` phase-duration guard | Will re-introduce the Kapalabhati robot problem |
| Set `visible: true` on Kapalabhati without product sign-off | Known broken audio experience |
| Skip `completeSession` dispatch on Breathe session end | Breaks streak and badge |

---

## 7. Adding a new technique — checklist

Before setting `visible: true` on any new or existing technique:

- [ ] Every `stepLabel` has a matching `stepAudioId` with a confirmed file in `assets/audio/`
- [ ] All phases that play a cue are ≥ 2.5 s
- [ ] The technique has a unique cover image (no shared covers)
- [ ] `resolveAudioForPhase` tested manually: voice plays, bell plays, off plays silence
- [ ] `SessionCompleteStudio` shown on completion
- [ ] `first_breathe` badge logic tested if this is the user's first session

---

## 8. File locations reference

| What | File |
|---|---|
| Technique definitions + visibility | `data/breathingTechniques.ts` |
| Audio asset map | `data/breatheAudioAssets.ts` |
| Phase audio resolver (Rule B guard) | `components/breathing/BreathingExercise.tsx` |
| Session completion dispatch | `screens/BreathingSessionScreen.tsx` |
| Badge award | `engine/streakEngine.ts` |
| Hub render + filtering | `screens/BreathingScreen.tsx` |
| Profile settings | `services/breathe/breatheSettings.ts` |
| Audio files | `assets/audio/laura*.mp3` |

---

## 9. Specialty audio sourcing (for the human, not Cursor)

To create the three missing clips (`laurasighout.mp3`, `laurahum.mp3`, `lauraha.mp3`):

1. Go to [elevenlabs.io](https://elevenlabs.io) → Voice Lab → Instant Voice Clone
2. Upload `assets/audio/laurainhale.mp3` as the reference voice
3. Generate each phrase with these exact prompts:

| File | Type in ElevenLabs | Tone note |
|---|---|---|
| `laurasighout.mp3` | `Sigh out.` | Slow, soft, like releasing tension |
| `laurahum.mp3` | `Hmmm.` | Nasal, single held note, gentle |
| `lauraha.mp3` | `Ha.` (period, not !) | Brief controlled exhale — not a shout |

4. Normalize to match existing clips:

```bash
ffmpeg -i laurasighout_raw.mp3 -af loudnorm=I=-24:TP=-10:LRA=7 assets/audio/laurasighout.mp3
ffmpeg -i laurahum_raw.mp3     -af loudnorm=I=-24:TP=-10:LRA=7 assets/audio/laurahum.mp3
ffmpeg -i lauraha_raw.mp3      -af loudnorm=I=-24:TP=-10:LRA=7 assets/audio/lauraha.mp3
```

5. Once files are in `assets/audio/`, set `sighOut`/`hum`/`ha` in `breatheAudioAssets.ts` and run the test suite.

---

*End of system prompt. Everything above is law for the Breathe feature.*
