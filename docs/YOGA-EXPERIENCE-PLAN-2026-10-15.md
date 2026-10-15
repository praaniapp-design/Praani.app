# Praani Yoga: voice-guided experience plan

Date: 2026-10-15 · Branch: `preview/content-v2` · Author: Grok Bot (acting as senior yoga trainer + wellness-app product designer)
Status: **plan only. No app code was changed.** Everything marked "existing" below was read from the repo; everything marked "proposed" is a recommendation, and numbers marked "est." are my estimates, not measurements.

Bala's brief: yoga as a voice-guided experience like Moment's resets, for working employees: simple desk movements in working hours, full Morning, Evening and Night sessions outside them, designed like a top studio app. Marketing may mention yoga and breathing.

Guardrails used throughout: movement and relaxation only. No medical or therapy claims, no promised outcomes ("relieves pain", "cures", "improves sleep"), no invented statistics. Safety notes are general "skip or adapt if" guidance.

---

## 1. What exists now, and what is weak

### 1.1 Real inventory (from the code)

| Area | What is there | Where |
|---|---|---|
| Illustrated sessions | **17** hand-built classes, 8–15 min, all mat-based (standing, floor, hips, calm, evening, one core class). Each ends in corpse pose. Run on `SessionClock` with per-pose timers and a text "transition note". | `data/yoga/studio-library.ts` (`STUDIO_SESSIONS`) |
| Session ids | morning-flow, energy-quick-8, energy-sun-12, lunch-standing-10, focus-balance-10, lunch-flow-15, hip-lunch-12, hip-opener, spine-twist-12, full-body-stretch, easy-stretch-10, calm-breath-10, stress-relief-15, evening-unwind, decompress-8, sleep-evening-10, strength-core-15 | same |
| Pose art | 589 PNGs in `assets/yoga/poses/`, imported from a Pocket Yoga dataset (`pose-pocketyoga-import-report.txt`: 159 matched, 404 of 563 catalogue poses without that art). The 17 sessions use only **25 distinct poses**, and all 25 have art. | `assets/yoga/poses`, `data/yoga-pose-illustrations.generated.ts` |
| Hub art | 3 hub/program images + 30 session covers (webp). | `assets/images/yoga/` |
| Player | `GuidedSessionScreen` (1,016 lines): pose illustration, countdown ring, next-pose banner, transport controls, pose info sheet. One bell (`cuebell1.mp3`) via `expo-av` on pose change. | `screens/GuidedSessionScreen.tsx`, `hooks/useSessionTimer.ts` |
| Other screens | `YogaHomeScreen` (one hero class chosen by hour, "New to yoga?", 5-day path, pose library link), `YogaExploreScreen`, `YogaCourseDetailScreen`, `YogaJourneyDetailScreen`, `YogaSessionBuilderScreen`, `PoseLibraryScreen`, `PoseDetailScreen`. | `screens/` |
| Program | One path, **First Steps** (5 days, 10–12 min each). | `data/yoga/local-programs.ts` |
| Chair content (dormant) | 10 chair recipes + 3 hand-tuned chair sessions (`chair-professional-10`, `chair-boardroom-6`, `chair-workday-12`) exist in data. **They are not in the product**: `STUDIO_SESSIONS` does not include them, `DESK_SESSION_COURSE_IDS` is empty ("Desk sessions removed from product surface"), and `OFFICE_CHAIR_RECIPES` is referenced only by a test. | `data/yoga/office-chair-*.ts` |
| Video side ("Desk yoga") | Six curated YouTube playlists (Office break, Neck and shoulders, Chair yoga, Lower back, Stress, Stretch) filtered to ≤20 min and on-theme. Third-party content; written permission is still an open TODO. | `components/guided/DeskMoveHub.tsx`, `data/deskYogaCuration.ts`, `docs/TODO-THIRD-PARTY-VIDEO-PERMISSION.md` |
| Safety copy | `contraindicationsForPose()` derives general "take care if…" lines per pose (inversion, twist, wrist load, etc.) and a breath cue. | `data/yoga/pose-safety.ts` |
| Access | `canAccessYogaCourse`: free only the ids in `FREE_YOGA_COURSE_IDS`; if empty, **only the first studio class** (`morning-flow`). Pro unlocks all. Builder flows are Pro. | `services/billing/contentAccess.ts` |
| Placement | No yoga tab. Tabs are Home, Sounds, Progress, Profile. Yoga is `YogaHome`, reached from `HomeExploreScreen`. | `navigation/BottomTabNavigator.tsx`, `screens/HomeExploreScreen.tsx` |
| Time-of-day | `heroCourseIdForHour`: 05–11 `morning-flow`, 11–17 `energy-quick-8`, otherwise `evening-unwind`. | `data/yoga/studio-library.ts` |

### 1.2 What is weak (verified)

1. **There is no voice in yoga at all.** The player shows a text note and plays a bell. Moment resets are voiced; yoga is silent text, so the user must keep looking at the screen, which is the opposite of a workday companion.
2. **"Desk" is not really at the desk.** The chair data uses floor-seated art (`seated-cat`, `easy`, `knee-pile-eagle` are cross-legged or kneeling floor poses). The art slug named `chair` is the standing squat (Utkatasana), not an office chair. The working-hours use case has no honest illustrated content, and the desk videos are other people's YouTube.
3. **Sessions are too long and too floor-based for work hours.** Shortest is 8 min and needs a mat; every class ends lying down.
4. **No sides, no breath.** `engine/sessionClock.ts` has side-switch cues disabled ("all poses run their full duration"), so "right side, then left" is not guided. `pose-safety.ts` has a breath cue but nothing speaks it.
5. **Art is low resolution.** The pose PNGs are about 292 px tall (checked: `seated-cat` 138×292, `mountain` 74×292, `corpse` 248×292). They will look soft at the large player size the new design needs. The figures use their own colours (teal top, dark trousers), not the Evergreen Night palette; the existing web-only tint only partly closes that. Its licence is not documented in the repo (dataset import; Pocket Yoga artwork). **Needs checking before we charge for it.**
6. **Time logic misses the brief.** Between 11:00 and 17:00 the hero is an 8-minute standing mat class ("RIGHT NOW"), not a desk move; there is no night session; `sleep-evening-10` is never surfaced by time; no notion of working hours (no setting exists in the code).
7. **Yoga is buried.** Home → Explore → Yoga → class. The best-fit content for a workday (short, discreet) is not on Home.
8. **Audio stack.** `expo-av` is deprecated (see `docs/NATIVE-AUDIO.md`, migration to `expo-audio` planned, 1.5–2 days). Voiced yoga should be built on the new stack, not the old one.
9. **Legacy accent colours.** Session data still carries `color_accent` values such as `#2563EB` (blue) and `#DC2626` (red). The player must ignore them and use theme A tokens (consistent with the earlier "one theme everywhere" requirement).

### 1.3 What is good (keep)
- The `SessionClock` engine, per-pose timers, schema (`ScheduledPose`), validation script and tests: a good base.
- The pose-safety layer and the info sheet idea.
- 25 usable existing poses for the full sessions.
- Completion tracking (`CompletedSession`, modality `yoga`) already feeds Progress.

---

## 2. The product

Two families, each named by the moment, not by yoga jargon. Working title for the shelf: **Move** (label in the app: "Yoga" is fine and may be used in marketing).

### 2.1 Catalogue at a glance

| ID | Name | When | Length (incl. transitions) | Where | Voice |
|---|---|---|---|---|---|
| D1 | Neck Release | any time | 2:00 | chair | yes |
| D2 | Shoulders & Upper Back | any time | 2:30 | chair | yes |
| D3 | Wrists & Typing Hands | between emails | 2:00 | chair | yes |
| D4 | Seated Spine | mid-morning, mid-afternoon | 3:00 | chair | yes |
| D5 | Seated Hips | after long sitting | 3:00 | chair | yes |
| D6 | Eye Reset | after screens | 1:40 | chair | yes |
| D7 | Stand & Open | mid-morning | 3:00 | standing at the desk | yes |
| D8 | Between Meetings | between calls | 1:30 | standing | yes |
| D9 | After-Lunch Wake-Up | after lunch | 3:00 | standing | yes |
| D10 | End-of-Day Release | last hour of work | 3:00 | chair then standing | yes |
| F1 | Morning Wake-Up | before work | 5:30 | mat | yes |
| F2 | Morning Flow | before work / weekends | 9:10 | mat | yes |
| F3 | Evening Wind-Down | after work | 9:15 | mat | yes |
| F4 | Night Restorative | before bed | 9:00 | mat or bed | yes |

Brief asked for Morning 5–10, Evening 8–12, Night 8–10 min: F1/F2, F3 and F4 fit. Desk sessions are 1:30–3:00 (brief: 1–3 min). The existing 17 mat classes stay as a "More classes" shelf (not voiced yet, see §6).

Timing notes: step times below **include** the transition into the step (no separate rest phase; set `rest_between_poses` to 0–2 s for voiced sessions). Durations are computed by summing the tables, not rounded.

### 2.2 Exact movement lists, order, safety

General rules shown once on the overview of every session (one line, expandable): *"Move gently, never to pain. Skip anything that doesn't feel right today. This is movement, not medical advice."* Pregnancy, recent surgery or injury, dizziness: check with a doctor before starting any session. No session makes a health claim, and no copy says "relieves", "treats", "fixes" or "improves sleep".

"Art" column: *existing* = a slug already in `assets/yoga/poses`; **new** = needs new illustration (see §4.3).

#### D1 · Neck Release  (Desk · at the chair; 2:00)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Settle: sit tall, three slow breaths | 10s | **new** `desk-settle` |
| 2 | Chin tuck (small nod back) | 20s | **new** `desk-chin-tuck` |
| 3 | Ear toward right shoulder | 20s | **new** `desk-neck-side` |
| 4 | Ear toward left shoulder | 20s | **new** `desk-neck-side` |
| 5 | Look over right shoulder | 15s | **new** `desk-neck-turn` |
| 6 | Look over left shoulder | 15s | **new** `desk-neck-turn` |
| 7 | Soften: shoulders down, jaw loose | 20s | **new** `desk-settle` |

- **Order logic:** Settle first so the voice has a calm starting point, then the smallest, safest range (tuck), side stretches, turns, and finish with softening. Rationale: neck work goes from nodding to side to turn, never ending on a large movement.
- **Safety:** Skip the head-turn steps if turning gives dizziness or tingling in the arms. Never roll the head in full circles; never push on the head with the hand. Stop if anything feels sharp.

#### D2 · Shoulders & Upper Back  (Desk · at the chair; 2:30)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Settle: feet flat, tall spine | 10s | **new** `desk-settle` |
| 2 | Lift and drop the shoulders | 20s | **new** `desk-shrug` |
| 3 | Slow shoulder rolls, backward | 25s | **new** `desk-shoulder-roll` |
| 4 | Cactus arms: open the chest | 25s | **new** `desk-cactus` |
| 5 | Eagle arms, right over left | 20s | **new** `desk-eagle-arms` |
| 6 | Eagle arms, left over right | 20s | **new** `desk-eagle-arms` |
| 7 | Hands clasped behind, lift | 20s | **new** `desk-clasp-behind` |
| 8 | Release and breathe | 10s | **new** `desk-settle` |

- **Order logic:** Shrug and roll warm the shoulder girdle before the bigger asks (cactus, eagle, clasp); finish on release.
- **Safety:** Skip eagle arms and the clasp-behind step with a recent shoulder injury; use a loose strap or towel in the hands if the clasp does not reach. Keep the neck long when opening the chest.

#### D3 · Wrists & Typing Hands  (Desk · at the chair; 2:00)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Open and close the fists | 15s | **new** `desk-fist-open` |
| 2 | Wrist circles, both directions | 20s | **new** `desk-wrist-circle` |
| 3 | Right forearm stretch, palm down | 15s | **new** `desk-forearm-down` |
| 4 | Left forearm stretch, palm down | 15s | **new** `desk-forearm-down` |
| 5 | Right forearm stretch, palm up | 15s | **new** `desk-forearm-up` |
| 6 | Left forearm stretch, palm up | 15s | **new** `desk-forearm-up` |
| 7 | Palms pressed together at the chest | 15s | **new** `desk-prayer-press` |
| 8 | Shake the hands out | 10s | **new** `desk-fist-open` |

- **Order logic:** Open and close the fists first to warm the hand; stretches second; shake out last.
- **Safety:** Keep stretches gentle, never to pain. Skip a step if it brings tingling or numbness. This is movement, not a treatment for any wrist condition: anyone with ongoing hand or wrist symptoms should ask a doctor.

#### D4 · Seated Spine  (Desk · at the chair; 3:00)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Settle and lengthen | 15s | **new** `desk-settle` |
| 2 | Seated cat-cow (rounding and arching) | 40s | **new** `desk-cat-cow` |
| 3 | Side bend to the right | 20s | **new** `desk-side-bend` |
| 4 | Side bend to the left | 20s | **new** `desk-side-bend` |
| 5 | Twist to the right | 25s | **new** `desk-twist` |
| 6 | Twist to the left | 25s | **new** `desk-twist` |
| 7 | Fold forward over the thighs | 25s | **new** `desk-fold` |
| 8 | Roll up slowly, breathe | 10s | **new** `desk-settle` |

- **Order logic:** Cat-cow first to find the spine, side bends, then twists (lowest to highest demand), fold last as the rest.
- **Safety:** Twist from the middle of the back, not the neck. Skip the fold if you feel light-headed when you come up. Keep the chair still (locked wheels or against a wall).

#### D5 · Seated Hips  (Desk · at the chair; 3:00)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Settle, feet flat | 10s | **new** `desk-settle` |
| 2 | Figure-four, right ankle on left knee | 40s | **new** `desk-figure4` |
| 3 | Figure-four, left ankle on right knee | 40s | **new** `desk-figure4` |
| 4 | Seated marching (wake up the legs) | 20s | **new** `desk-march` |
| 5 | Fold forward over the thighs | 30s | **new** `desk-fold` |
| 6 | Sit tall, hands on thighs, breathe | 20s | **new** `desk-settle` |
| 7 | Ankle circles, both feet | 20s | **new** `desk-ankle-circle` |

- **Order logic:** Figure-four is the main step; march in between to avoid long static holds; fold to finish.
- **Safety:** Skip figure-four if a knee or hip replacement or recent injury is a concern. Never force the knee down. Wear what you can move in; the figure-four works in trousers.

#### D6 · Eye Reset  (Desk · at the chair; 1:40)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Look away from the screen, soft blinks | 20s | **new** `eye-soft` |
| 2 | Palming: warm palms over closed eyes | 30s | **new** `eye-palm` |
| 3 | Focus near, then far, slowly | 25s | **new** `eye-focus` |
| 4 | Gentle eye circles, both ways | 20s | **new** `eye-circle` |
| 5 | Open, blink, look at something far | 5s | **new** `eye-soft` |

- **Order logic:** Away from the screen first, then palming (rest), then focus change, circles, and back to the screen.
- **Safety:** Not a vision exercise and not a substitute for an eye test. Palming is light contact only: never press on the eyeballs. If you wear contact lenses and they feel dry, skip palming and just look into the distance.

#### D7 · Stand & Open  (Desk · standing; 3:00)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Stand tall, feet hip-width | 15s | existing `mountain` |
| 2 | Reach up, lean right | 25s | existing `mountain-arms-up` |
| 3 | Reach up, lean left | 25s | existing `mountain-arms-up` |
| 4 | Hands clasped behind, open the chest | 25s | **new** `desk-stand-clasp` |
| 5 | Hands on the desk, hips back | 35s | **new** `desk-fold-desk` |
| 6 | Standing twist to the right | 20s | existing `mountain-side-twist` |
| 7 | Standing twist to the left | 20s | existing `mountain-side-twist` |
| 8 | Shake it out, breathe | 15s | existing `mountain` |

- **Order logic:** Reach and lean, chest open, desk fold, twists, shake out.
- **Safety:** Hands-on-desk step needs a stable desk (not a wheeled table or a laptop stand). Soft knees in every fold. Skip the twist if you have a recent back injury.

#### D8 · Between Meetings  (Desk · standing; 1:30)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Stand, drop the shoulders | 15s | existing `mountain` |
| 2 | Reach up, one long breath | 20s | existing `mountain-arms-up` |
| 3 | Soft-knee forward fold | 25s | existing `forward-bend` |
| 4 | Roll up slowly | 10s | existing `mountain` |
| 5 | Three slow breaths | 20s | existing `mountain` |

- **Order logic:** Shortest standing sequence; nothing deep. A single 90-second path to be usable between calls.
- **Safety:** Soft knees in the fold; roll up slowly. Skip the fold if you feel dizzy.

#### D9 · After-Lunch Wake-Up  (Desk · standing; 3:00)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Calf raises, slow | 25s | **new** `desk-calf-raise` |
| 2 | Marching on the spot | 25s | **new** `desk-stand-march` |
| 3 | Sit back toward the chair, rise | 30s | **new** `desk-chair-squat` |
| 4 | Standing twist to the right | 20s | existing `mountain-side-twist` |
| 5 | Standing twist to the left | 20s | existing `mountain-side-twist` |
| 6 | Reach up, lean right | 20s | existing `mountain-arms-up` |
| 7 | Reach up, lean left | 20s | existing `mountain-arms-up` |
| 8 | Soft-knee forward fold | 20s | existing `forward-bend` |

- **Order logic:** Wake the legs, then twist and reach, then fold; no heavy holds right after a meal.
- **Safety:** Calf raises and the sit-back are optional: skip them if knees or ankles are sore, or hold the desk. Keep the chair braced for the sit-back.

#### D10 · End-of-Day Release  (Desk · seated then standing; 3:00)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Settle and exhale the day | 15s | **new** `desk-settle` |
| 2 | Ear toward right shoulder | 20s | **new** `desk-neck-side` |
| 3 | Ear toward left shoulder | 20s | **new** `desk-neck-side` |
| 4 | Slow shoulder rolls | 20s | **new** `desk-shoulder-roll` |
| 5 | Cactus arms: open the chest | 25s | **new** `desk-cactus` |
| 6 | Hands on the desk, hips back | 35s | **new** `desk-fold-desk` |
| 7 | Seated twist, each side | 30s | **new** `desk-twist` |
| 8 | Close the laptop breath | 15s | **new** `desk-settle` |

- **Order logic:** Starts seated, ends with a stand-and-breathe cue so the last thing the user does is close the day.
- **Safety:** Same as Neck Release and Shoulders. Skip the desk fold if you feel dizzy when you come up.

#### F1 · Morning Wake-Up  (Morning · 6 min; 5:30)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Stand, three breaths | 30s | existing `mountain` |
| 2 | Reach up (inhale) | 25s | existing `mountain-arms-up` |
| 3 | Forward fold (exhale) | 30s | existing `forward-bend` |
| 4 | Halfway lift | 20s | existing `forward-bend-half-way` |
| 5 | Cat | 30s | existing `cat` |
| 6 | Cow | 30s | existing `dog` |
| 7 | Low lunge, right | 35s | existing `lunge-crescent-kneeling` |
| 8 | Low lunge, left | 35s | existing `lunge-crescent-kneeling` |
| 9 | Downward dog | 35s | existing `downward-dog` |
| 10 | Forward fold | 30s | existing `forward-bend` |
| 11 | Mountain, one breath for the day | 30s | existing `mountain` |

- **Order logic:** Standing breath, reach, fold, cat-cow, low lunges, dog, fold, mountain. Ends upright so the user is ready for the day.
- **Safety:** Needs a mat or non-slip floor. Skip downward dog with wrist pain and stay in the fold instead. Skip lunges if knees are sore; keep the back knee down on the mat.

#### F2 · Morning Flow  (Morning · 10 min; 9:10)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Stand, three breaths | 30s | existing `mountain` |
| 2 | Reach up | 25s | existing `mountain-arms-up` |
| 3 | Forward fold | 30s | existing `forward-bend` |
| 4 | Cat | 30s | existing `cat` |
| 5 | Cow | 30s | existing `dog` |
| 6 | Downward dog | 40s | existing `downward-dog` |
| 7 | Low lunge, right | 40s | existing `lunge-crescent-kneeling` |
| 8 | Low lunge, left | 40s | existing `lunge-crescent-kneeling` |
| 9 | Warrior II, right | 40s | existing `warrior-ii` |
| 10 | Warrior II, left | 40s | existing `warrior-ii` |
| 11 | Triangle, right | 30s | existing `triangle` |
| 12 | Triangle, left | 30s | existing `triangle` |
| 13 | Forward fold | 30s | existing `forward-bend` |
| 14 | Child's pose | 40s | existing `child` |
| 15 | Mountain, set an intention for the day | 45s | existing `mountain` |
| 16 | Closing rest | 30s | existing `corpse` |

- **Order logic:** Adds warrior II and triangle between the lunges and the fold; a short rest closes it.
- **Safety:** As Morning Wake-Up. Standing steps can be done near a wall or chair. Triangle: hand on shin or a block, not the floor, if hamstrings are tight.

#### F3 · Evening Wind-Down  (Evening · 10 min; 9:15)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Sit and settle | 45s | existing `easy` |
| 2 | Seated twist, right | 30s | existing `easy-twist` |
| 3 | Seated twist, left | 30s | existing `easy-twist` |
| 4 | Seated forward fold | 50s | existing `seated-forward-bend` |
| 5 | Bound angle (soles together) | 55s | existing `bound-angle` |
| 6 | Child's pose, wide knees | 50s | existing `child-wide` |
| 7 | Cat and cow, slow | 50s | existing `cat` |
| 8 | Supine twist, right | 45s | existing `supine-spinal-twist` |
| 9 | Supine twist, left | 45s | existing `supine-spinal-twist` |
| 10 | Reclining bound angle | 60s | existing `supine-bound-angle` |
| 11 | Final rest | 95s | existing `corpse` |

- **Order logic:** Seated, then floor: twists, fold, bound angle, child, cat-cow, supine twists, reclining bound angle, rest. Never inverted, nothing energising.
- **Safety:** Sit on a folded blanket if the hips are tight. Do not force the knees down in bound angle. Skip twists in pregnancy or after recent abdominal surgery; check with a doctor if unsure.

#### F4 · Night Restorative  (Night · 9 min; 9:00)

| # | Movement | Hold | Art |
|---|---|---|---|
| 1 | Lie down, settle the breath | 45s | existing `corpse` |
| 2 | Knee-to-chest hug, right | 40s | existing `wind-removing-half` |
| 3 | Knee-to-chest hug, left | 40s | existing `wind-removing-half` |
| 4 | Supine twist, right | 50s | existing `supine-spinal-twist` |
| 5 | Supine twist, left | 50s | existing `supine-spinal-twist` |
| 6 | Reclining bound angle | 90s | existing `supine-bound-angle` |
| 7 | Child's pose | 50s | existing `child` |
| 8 | Bridge, gentle, then release | 40s | existing `bridge-preparation` |
| 9 | Final rest, nothing to do | 135s | existing `corpse` |

- **Order logic:** All lying down or on the floor; every step is a release; the last 135 s is rest with a minimal voice.
- **Safety:** Place a cushion under the head or knees if more comfortable. Skip bridge with a neck injury (the cue is gentle and short; the step is optional). May be done in bed. If you tend to fall asleep, that is fine; the closing line lets you stay.

---

## 3. Voice-guided script design

### 3.1 Voice and style (per `docs/content-v2/VOICE-SPEC.md`)
- Voice **Callirrhoe**, model `gemini-2.5-flash-preview-tts`, single speaker, the **locked production prompt** (§3a of VOICE-SPEC) unchanged, neutral Indian English, same mastering (−16 LUFS, ≤ −1.5 dBTP, 64 kbps mono MP3, 0.6 s pre-roll). Same voice as the resets so the app has one personality. Do not mix voices.
- Trainer, not mystic. A capable instructor who has taught desk workers: plain words, body first, short. **Never**: chakra, energy flow, "let go of toxins", "namaste", "cleanse", "heal", "detox", ellipses, or any outcome promise.
- Pace 115–125 wpm; yoga cues are shorter than reset prose, with the silences doing the work. Silence is the default; the voice speaks at defined moments only.
- Language: neutral English names first ("ear toward your right shoulder"); Sanskrit names are not spoken in desk sessions, and optionally once in Morning/Evening/Night sessions after the English ("warrior two").

### 3.2 Cue anatomy (every movement)
Each step has up to three spoken moments, each its own clip:

| Moment | When it plays | Content | Length rule |
|---|---|---|---|
| **ENTER** | 0.6 s after the step starts (chime first) | Where to be → what to do → breath. "Rest your right hand on your left knee. Turn from the middle of your back. Breathe out as you turn." | ≤ 45 % of the step, max 14 s (≈ 28 words) |
| **HOLD** (steps ≥ 35 s) | Half-way, or at a set offset | One breath cue plus one body reminder. "Stay here. Shoulders heavy. Slow breath in. And out." (no ellipses, per VOICE-SPEC) | ≈ 6–8 s, ≤ 16 words |
| **LAST BREATH** (optional, ≥ 40 s) | 5 s before the end | "One more breath here." | ≤ 2 s |

Rules:
1. **Cue → breath → hold timing** in that order. Name the body part before the action.
2. **Side changes are explicit**: the second side starts with "Now the left side" (shared clip, see §3.5), because the engine's side-switch is currently disabled.
3. **No voice over the last 3 s of a step**, so the chime and the next ENTER are clean.
4. Breath cues use the existing `breathCueForPose` rule: exhale into twists and folds, inhale to open the chest, steady breath in balances.
5. Pace modifiers: seated steps use the longer "settle" phrasing; the closing rest steps of Evening and Night speak **very little** (≤ 2 short lines in 90 s) so the silence is the feature. Night never sounds sleepy-whispered (voice stays the same, the script gets shorter).
6. Every session has a **15–20 s intro** (what this is, one safety line, "start when you're ready") and a **12–15 s outro** (one line of recognition, one line pointing to the day or to rest). Intro safety line is always the same clip: "Move gently. Skip anything that doesn't feel right today."

### 3.3 Sample script (Neck Release, D1, 2:00)

| Step | Spoken (rendered as separate clips; `[…]` is a pause marker, no text is read aloud for markers) |
|---|---|
| Intro | "Two minutes for your neck. [short pause] Move gently. Skip anything that doesn't feel right today. [medium pause] Sit tall, feet flat on the floor. Start when you're ready." |
| Settle (10 s) | "Sit tall. Let your shoulders drop. [long pause] Three slow breaths." |
| Chin tuck (20 s) | "Draw your chin back, like making a small double chin. [medium pause] Breathe in, and release. Small movements. Repeat." |
| Right ear (20 s) | "Ear toward your right shoulder. Keep the left shoulder heavy. [medium pause] Breathe out slowly." Hold clip: "Stay. Slow breath in. And out." |
| Left ear (20 s) | "Now the left side. Ear toward your left shoulder. Right shoulder heavy." |
| Look right (15 s) | "Come back to centre. Turn your head slowly to look over your right shoulder. Breathe out as you turn." |
| Look left (15 s) | "Back to centre. Now look over your left shoulder." |
| Soften (20 s) | "Face the screen again. Let your jaw loosen. Shoulders down. [long pause] Notice how your neck feels now." |
| Outro | "That's it. [short pause] Take that softness back to your work." |

(Check: the ENTER clips are 6–10 s in 15–20 s steps, inside the 45 % rule.)

### 3.4 Timer sync and the audio mix

Proposed `useSessionVoice` hook that subscribes to `SessionClock` and drives audio; the clock stays the single source of truth.
- **Cue alignment.** Each step in the data carries `voice: { enter, hold?, holdAtSec?, last? }` (clip ids). The hook fires `enter` at +0.6 s, `hold` at `holdAtSec` (default half), `last` at −5 s. A build-time check fails the build if a clip would run past `duration − 3 s`.
- **Pose change.** A soft chime (new, ~0.8 s, wood/bowl, not the current harsh `cuebell1.mp3`) plays at each step start; the voice starts 0.6 s later. Chime can be turned off.
- **Pause / resume.** Pause stops the clip with a 150 ms fade. Resume replays the current clip from its start only if it had played < 3 s; otherwise it continues silently into the hold.
- **Skip / back.** Cancel the clip with a 150 ms fade, start the new step's ENTER at +0.6 s. Never queue two clips.
- **Music bed (optional).** Existing `assets/audio/soft-listening-bed.mp3` (and `assets/audio/bed/`) looped at about **−18 dB under the voice** (ducked a further 6 dB while a clip plays), fades in 2 s, out 3 s. Off by default in desk sessions (the office is quiet or on earbuds), **on by default** in Evening and Night.
- **Mix control.** One small "Voice · Chime · Music" row of three toggles on the player; remembered per user. Voice off = text cues only (the existing `transition_note` strings are kept as captions, so the session still works muted at the desk).
- **Background and earbuds.** Use the planned `expo-audio` migration (`docs/NATIVE-AUDIO.md`): background play and lock-screen controls for Morning/Evening/Night (the phone is on the floor), silent-switch override.
- **Captions.** Always show the current cue text, so voice-off and hard-of-hearing users get the same session.

### 3.5 Generation and QA at scale

Reuse the proven batch pipeline (`docs/content-v2/_gen/tts_render_batch.py`: per-sentence lines, silence stretching, faster-whisper transcript check, mastering, `check:resets`-style gate), adapted for clips.

1. **Per-clip rendering, not per-session.** One TTS request per clip (≤ 14 s each), so clips are re-takable alone and shared across sessions. Stitching is only used to build the intro/outro from sentences, as the resets do.
2. **Shared clip library.** Clips are keyed by movement + side (e.g. `neck-ear-right-enter`), so identical movements in several sessions use one file. Generic clips (≈ 12): "Now the left side", "Now the right side", "One more breath", count-in, "Release", "Come back to centre", the safety line, etc.
3. **Script source of truth.** `docs/content-v2/yoga/*.md` (one per session) → generator → `audio-source/yoga/<clip>.flac` → mastered MP3 in `assets/audio/yoga/` (or the R2 library, see `docs/listen-library-r2.md`) → transcripts in `docs/reset-transcripts/yoga/`.
4. **Automated QA per clip:** duration vs step budget (the 45 % rule), words ÷ speech seconds in 115–125 wpm, Whisper transcript diff (no skipped or added words, no spoken brackets), −16 LUFS ±0.5 and true peak, silence head/tail. Human pass on earbuds and phone speaker using the VOICE-SPEC checklist (§8 there), plus two yoga checks: *every cue names the body part first*, *side words are right* (R/L mix-ups are the most likely script error; have a second person read each side-switch).
5. **Take policy:** 3 takes per clip, keep the best (as VOICE-SPEC §7).

**Sizing (est., from the tables in §2.2; ≈ 2 words per second of speech, 45 %-rule clip lengths, intro 20 s, outro 15 s, 12 generic clips):**

| Scope | Clips (unique files) | Spoken audio | Words | TTS requests at 3 takes (+20 % retakes) | Mastered size at 64 kbps |
|---|---|---|---|---|---|
| First release slice (6 desk + 3 full, §6) | ≈ 119 | ≈ 21 min | ≈ 2,500 | ≈ 360 (≈ 430) | ≈ 10 MB |
| All 14 sessions | ≈ 162 | ≈ 30 min | ≈ 3,550 | ≈ 490 (≈ 580) | ≈ 15 MB |

Quota: the repo does not record Gemini TTS rate or daily limits, and I have not verified the current ones, so **check the live per-minute and per-day request limits for `gemini-2.5-flash-preview-tts` in AI Studio before the run**. The need is the request counts above (≈ 430 for the slice, ≈ 580 for everything). Practical plan: render in batches of about 40–60 clips per sitting with low concurrency and the existing retry-with-backoff, so even a modest daily cap finishes the slice in a few days.

---

## 4. Visual and interaction design (theme A, Evergreen Night, `components/ds`)

Reference feel: Down Dog (one clear thing at a time), Alo Moves (large calm imagery, restrained type), Apple Fitness+ (progress ring, "what's next"), Peloton Yoga (a visible timeline), Moment (voice first, minimal chrome). Use only `components/ds` and theme A tokens; no per-session `color_accent`.

### 4.1 Session overview (before start)
- Full-bleed dark hero with the pose art (or first-step art) large, soft vignette. Title, time ("3 min"), place chip ("At your chair" / "Standing at your desk" / "On a mat"), and **one** line of what you'll do ("Neck, shoulders, and a few slow breaths").
- Row of tiny icons for the movement sequence (the step list, tappable to preview the pose; no extra text).
- Three toggles: Voice, Chime, Music (defaults per §3.4). One **Begin** button. Safety line in small text under the button with a "Who should skip?" expander showing that session's safety note from §2.2.
- Desk sessions say "Nothing to set up. Sit where you are." Full sessions say "You'll need a mat or a soft floor."

### 4.2 Player screen
Top to bottom, one thing per zone:
1. **Header:** close (X) left, session name centre, mix button right (opens the Voice/Chime/Music sheet).
2. **Stage (≈ 55 % of height):** large pose illustration centred on a deep green-black field with a faint radial glow. A **thin breathing ring** circles the art: slowly expands on inhale and contracts on exhale at a step-specific breath rate (default 4 s in / 6 s out), so the ring itself guides the breath. Movement steps with two frames (e.g. cat/cow, side bend) cross-fade between frames in sync with the ring.
3. **Timer:** the step's remaining seconds in large type inside the lower arc of the ring (reuse `PoseCountdownRing`), so there is no separate timer widget.
4. **Cue line:** the current spoken cue as a caption, two lines max, fades in with the voice.
5. **Next:** small "Next · Look over right shoulder" with a 40 px thumbnail (reuse `UpNextBanner`). Haptic and chime tell the user it's time to change; they don't need to look.
6. **Progress:** a segmented bar at the very top (one segment per step, filled as time passes), like a workout timeline.
7. **Controls:** big Pause/Play centre, Skip and Back to either side, all in `ds` buttons with `PressScale`. Tapping the stage hides the controls so the screen can be almost empty.

Motion details (use existing `useEntrance`, `PressScale`): art cross-fade 250 ms ease-out between steps; the incoming art rises 8 px while fading in; ring color and size animate on the UI thread; pause dims the stage to 70 % with the ring frozen; end of session eases the ring to full and then dissolves into the completion screen. No bouncing, no confetti.

Haptics: light impact at every step change; soft double-tap at half-way of the session and at the side change; success notification at completion. Respect the system "reduce motion" and a Profile setting "Haptics: on/off".

### 4.3 Pose illustration approach: the gap

**Existing:** the 25 poses used by the mat sessions, all present (§1). They are small (≈ 292 px tall), their own colour palette, and of unclear licence.

**Gap:** **30 new pieces**, all for the chair, eye and desk-standing steps. Every mat and most standing steps across the 14 sessions reuse existing slugs `mountain`, `mountain-arms-up`, `mountain-side-twist`, `forward-bend`, `forward-bend-half-way`, `cat`, `dog`, `lunge-crescent-kneeling`, `downward-dog`, `warrior-ii`, `triangle`, `child`, `child-wide`, `easy`, `easy-twist`, `seated-forward-bend`, `bound-angle`, `supine-spinal-twist`, `supine-bound-angle`, `wind-removing-half`, `bridge-preparation`, `corpse`. The 30 new keys:

- Chair, neck and shoulders: `desk-settle`, `desk-chin-tuck`, `desk-neck-side`, `desk-neck-turn`, `desk-shrug`, `desk-shoulder-roll`, `desk-cactus`, `desk-eagle-arms`, `desk-clasp-behind`
- Chair, hands and spine: `desk-fist-open`, `desk-wrist-circle`, `desk-forearm-down`, `desk-forearm-up`, `desk-prayer-press`, `desk-cat-cow` (2 frames), `desk-side-bend`, `desk-twist`, `desk-fold`
- Chair, hips and legs: `desk-figure4`, `desk-march`, `desk-ankle-circle`
- Eyes: `eye-soft`, `eye-palm`, `eye-focus`, `eye-circle`
- Standing at the desk: `desk-stand-clasp`, `desk-fold-desk`, `desk-calf-raise`, `desk-stand-march`, `desk-chair-squat`

The first release slice needs **19** of these (the rest belong to D5, D6, D7, D9).

**How to produce them consistently in theme A:**
1. **Recommended: commission or build one character in a vector rig, not AI image generation.** One neutral figure (gender-neutral, office-appropriate clothing: shirt and trousers, not yoga wear, in the theme's muted greens and a single warm accent), drawn once as layered SVG with named joints, then posed per movement. One author, one stroke weight, one palette gives the consistency AI image batches do not.
2. Deliver as **SVG (or Lottie/Skia-ready vector)** at 1200 px for stills, with a transparent background and a "line + soft fill" style that reads on the dark field. Two-frame moves ship as `-a` / `-b` pairs.
3. Add a prop layer (chair, desk edge) in a muted tone so the context ("this is at your chair") is visible. This is the main thing the current art cannot show.
4. Replace the 25 existing mat poses with the same style in a second phase; until then, apply the existing web tint and a dark radial glow behind them so they sit acceptably in the dark player, and show the licence question to Bala (§7).
5. QA per piece: anatomy sanity, left/right correctness (the figure's "right" ear toward the **viewer-left or mirrored per a documented rule**, decided once and applied everywhere), same canvas, same baseline, legible at 160 px.
6. Skia rig for true animation (joints interpolating between keyframes) is a later upgrade; stills with cross-fades and the breathing ring are enough to feel premium for launch.

### 4.4 Completion screen
Dark, calm, no medal. Large line: "Done. {n} minutes." Under it, one sentence matched to the session (desk: "Back to it."; Evening: "Rest well."), the **week rhythm dots** (7 dots, today filled), and two buttons: primary **Done**, secondary a single suggested next move based on time of day (e.g. after D4: "Wrists, 2 min"). Share is not offered. Haptic success once. Writes a `CompletedSession` with modality yoga as today.

### 4.5 Weekly practice rhythm
A one-line rhythm, not a streak shame: "This week: 4 moves" with dots for the last 7 days, shown on the yoga hub and Home card. A gentle suggestion line under it: "Try one morning and one evening session this week" (suggestion only). The existing `YogaStreakBar` and `HomeStreakArc` can show it; no new data model, no reminders beyond the user-set reminders that already exist (`Reminders` screen), plus an optional "Move break" reminder type.

---

## 5. Access and placement

### 5.1 Where yoga lives
- **No new tab.** The tab bar is Home, Sounds, Progress, Profile, plus the Walk centre button; adding a fifth tab hurts the 3-tap promise. Instead:
  1. **Home**: one time-matched **Move card** (see §5.2) under the primary pick and "What's on your mind?".
  2. **Explore**: Yoga stays a first-class shelf, retitled with its two shelves: **At your desk** (D1–D10) and **Full sessions** (F1–F4). The 17 existing mat classes move under a "More classes" row; the YouTube "Desk yoga" playlists become a "Watch and follow" row at the bottom.
  3. **Pick by moment**: the workday label chips already on Home ("Before a meeting", "After a meeting", "End of day") each map to a desk session so yoga also appears as an *answer to a moment*: Before a meeting → D8; After a meeting → D1 or D4; End of day → D10; plus a new chip "Been sitting a while" → D5/D2.
- Rename the hub header from "A class for today." to the time-matched title.

### 5.2 Time-of-day logic
Local time, with **working hours default Mon–Fri 09:30–18:30**. This is an assumption: no work-hours setting exists in the app today (§7 Q1); until Bala confirms, ship the default and an "I work different hours" row in Reminders/Profile later.

| Time (local) | Hero on the Move card | Alternates (chips) |
|---|---|---|
| 05:30–09:30 | F1 Morning Wake-Up (F2 on weekends) | D8, D1 |
| 09:30–12:30 (work) | Rotating desk pick: D4 or D2 (alternates so the same body area isn't suggested twice in a row) | D3, D6, D7 |
| 12:30–15:00 (work) | D9 After-Lunch Wake-Up | D5, D8 |
| 15:00–17:30 (work) | D5 or D3 (whichever wasn't done today) | D1, D6 |
| 17:30–18:30 (work) | D10 End-of-Day Release | D2 |
| 18:30–21:30 | F3 Evening Wind-Down | D10 |
| 21:30–05:30 | F4 Night Restorative | F3 |
| Weekends, any day | Full sessions all day, desk picks as alternates | |

Rules: never suggest a mat session during working hours as the hero (the user can still pick one); never suggest the Night session before 20:30; the card shows "Done today" and moves to the next fit once the hero has been done.

### 5.3 Free vs paid
Principle from `docs/FREE-VS-PAID-2026-10-15.md`: free must show the product's best moment; paid is the rest.
- **Free (3):** **Neck Release (D1)**, **Between Meetings (D8)**, **Morning Wake-Up (F1)**. One chair, one standing, one full session, all voiced, so the free user hears the whole concept at its best. (Today only `morning-flow` is free.)
- **Paid:** D2–D7, D9, D10, F2–F4, the 17 mat classes, First Steps, the session builder, and the video playlists beyond the first video (as now).
- Locked cards show the existing lock glyph and open the membership page. The free sessions must not feel like a demo: no ads, no countdown, full voice.
- Marketing line options (yoga and breathing may be mentioned): "Guided movement for every part of your workday: at your chair, between meetings, and winding down at night." Nothing about outcomes.

### 5.4 Home placement
One card, same size as the existing Home picks, theme A. Eyebrow (existing small caps): "AT YOUR DESK" / "THIS MORNING" / "THIS EVENING" / "TONIGHT". Title (session name), "2 min · voice guided" is **not** shown (no mention of voice in marketing copy per Bala's earlier note; use "2 min" and the place chip only). Begin button starts the player directly (1 tap from Home to a running session; the overview is skipped when launched from Home and shown when launched from Explore).

---

## 6. What is required

### 6.1 Gap list, ranked and sized
Sizes are my estimates for one developer or one person for the art/audio, not measured.

| # | Gap | Type | Size | Rank |
|---|---|---|---|---|
| 1 | Voice engine: `useSessionVoice` + step `voice` data + clip ids + chime + pause/skip handling + build-time fit check | code | M (3–4 days) | P0 |
| 2 | Migrate audio to `expo-audio` for the yoga path (background, lock-screen, silent switch). Can be limited to the new hook if the full migration (1.5–2 days, `docs/NATIVE-AUDIO.md`) is not yet scheduled | code | M | P0 |
| 3 | New session data for D1–D10, F1–F4 (tables in §2.2 → `data/yoga/voice-sessions.ts` with `ScheduledPose` + voice ids + side flags), re-enable side-switch cue in `SessionClock` as a data-driven event | code/data | M | P0 |
| 4 | Scripts for the first-slice sessions (119 clips), QA'd by a human who knows yoga | copy | M (≈ 3 days writing + review) | P0 |
| 5 | TTS render and QA of those clips (≈ 430 requests, §3.5) | audio | M | P0 |
| 6 | 19 new pose illustrations for the slice (§4.3) | art | L (commission; depends on artist) | P0 |
| 7 | Player redesign: stage, breathing ring, next preview, mix sheet, captions, haptics, theme-A tokens only | code | L (4–5 days) | P0 |
| 8 | Session overview + completion screens + weekly rhythm | code | M (2 days) | P1 |
| 9 | Time-of-day Move card on Home + Explore shelves + moment-chip mapping + free/paid ids | code | M (2 days) | P1 |
| 10 | Soft chime (new) and music-bed levels | audio | S | P1 |
| 11 | Remaining 5 sessions: D5, D6, D7, D9, F2 scripts, audio, 11 more art pieces | copy/audio/art | M | P2 |
| 12 | Replace the 25 existing mat poses with the new style (or confirm licence) | art | L | P2 |
| 13 | Offline caching of yoga clips (web cache pattern exists for resets; native download later) | code | S–M | P2 |
| 14 | Skia-rigged animated figures | code/art | L | P3 |
| 15 | Hindi voice versions | audio | L | later |
| 16 | Tests: extend `validate-yoga-catalog`, a voice-fit test, snapshot of player in all states | code | S–M | with each phase |

### 6.2 Recommended build order
1. **Foundations (week 1):** items 3, 1, 2, and the art commission brief (item 6) started the same day, since art has the longest lead time.
2. **Scripts and audio (week 1–2, parallel to code):** items 4, 5, 10.
3. **Player and screens (week 2):** items 7, 8.
4. **Placement (week 2–3):** item 9, and the free/paid switch.
5. **Complete the set (week 3+):** items 11, 12, 13.

### 6.3 First release slice
**6 desk + 3 full**, chosen to cover every moment of the day with the fewest assets:

| Moment | Session |
|---|---|
| Between calls | D8 Between Meetings (free; **uses only existing art**) |
| Any time, neck | D1 Neck Release (free) |
| Shoulders | D2 Shoulders & Upper Back |
| Typing | D3 Wrists & Typing Hands |
| Mid-day spine | D4 Seated Spine |
| End of work | D10 End-of-Day Release |
| Morning | F1 Morning Wake-Up (free; **existing art only**) |
| Evening | F3 Evening Wind-Down (**existing art only**) |
| Night | F4 Night Restorative (**existing art only**) |

Why this slice: all three full sessions and D8 need **no new art**, so the voice engine and the three time-of-day experiences can be shipped and tested before the illustrations arrive; the six desk sessions need 19 new pieces; free users get one session in each of the three kinds. Nine voiced sessions, ≈ 119 clips, ≈ 21 min of audio, ≈ 10 MB.
If art slips, release F1/F3/F4 and D8 first (four sessions, zero new art), then add the other five desk sessions as the illustrations land.

---

## 7. Questions only Bala can answer

1. **Working hours.** Is Mon–Fri 09:30–18:30 the right default for "desk time" versus "full session time"? (No setting exists today.)
2. **Pose art.** Which route for the 30 new illustrations: (a) commission an illustrator for one consistent vector figure (my recommendation), (b) AI-generated, accepting less consistency, or (c) reuse the current Pocket-Yoga-style figures and draw only the chair poses? Also: do you hold a licence for the existing Pocket Yoga-derived pose art? The repo has none on file, and it is the one thing in this plan that could block charging for it.
3. **Free set.** Are Neck Release, Between Meetings and Morning Wake-Up the right three free sessions?
4. **Voice.** Confirm one voice (Callirrhoe) for all yoga, as for resets, and approve the trainer tone in §3 after you hear one rendered session (I suggest D1 first, ~12 clips).
5. **The existing 17 mat classes and the YouTube videos.** Keep them as secondary shelves (my recommendation), or retire the YouTube videos from the main Yoga entry until written permission exists?

---

## Implementation status (2026-10-15)

Built on `preview/content-v2`, theme A (`components/ds`). Authoring source: `tools/yoga-voice/author_sessions.py` → `data/yoga/voice/yoga-voice-source.json` (14 sessions, 161 clips: 145 yoga, 16 Breathe).

**Engine.** `engine/voiceSessionClock.ts` is a deterministic clock with an injectable time source. Pose-change chime, voice cue, hold cue, side-switch cue and haptics are all driven from its events, so pause, resume and skip cannot drift or double-fire. Each clip has a time budget checked at render time and in jest (a spoken line never runs past its pose).

**Side switch (fixed).** The legacy `engine/sessionClock.ts` keeps bilateral splitting disabled. The new engine handles sides explicitly: one-side poses are authored as Right then Left steps with a "Now the left side" cue, and two-sided holds get a switch chime plus a soft double haptic at the halfway mark.

**Voice.** Gemini TTS, Callirrhoe, locked prompt P2 per `docs/content-v2/VOICE-SPEC.md`, per-clip rendering, sentence pauses, −16 LUFS / ≤ −1 dBTP, Whisper transcript QA on every final MP3 (`docs/YOGA-VOICE-TRANSCRIPTS.md`). Clips are reused across sessions. `npm run build:yoga-voice` is resumable (skips finished clips, retries failed ones, stops cleanly on a daily 429 and writes `docs/YOGA-VOICE-QUEUE.md`). `npm run check:yoga-voice` validates outputs without API calls. A session appears in the app only when every one of its clips is rendered and passed QA.

**Breathe voice.** All 8 visible techniques speak "Breathe in / Hold / Breathe out / Hold" (bottom hold only where the technique has one), with a short intro before round 1 ("Settle in. We'll begin with an inhale.", with the pattern for Box, 4-7-8, Physiological sigh, Ujjayi and Bhramari), an outro ("Let your breathing return to normal."), and a halfway cue only on phases of 7 s or longer (4-7-8 hold and exhale, Bhramari exhale). Cues start in `runStep`, at the same moment the sphere animation starts. Pause stops the clip and the halfway timer. Resume restarts the current phase from its start (existing behaviour), so the cue repeats at that boundary. The intro plays once and is not replayed on resume. If the app's phase timings ever differ from what the clips were written for, the plan stays silent rather than speak out of step (`utils/breatheVoicePlan.ts`, tested). Breathe defaults: Voice ON, Chime OFF, Music as before.

**Placement.** Home: a time-matched Move card (desk sessions inside working hours Mon–Fri 09:30–18:30, Morning, Evening or Night sessions outside them). Yoga hub (formerly "Desk yoga"): Move now, At your desk, Full sessions, a Desk time row (adjustable), then More classes (the 17 mat classes) and Watch and follow (the YouTube playlists). Free: Neck Release, Between Meetings, Morning Wake-Up (through the existing entitlement mechanism; guided-session entitlement ids are prefixed `voice:` so they cannot collide with legacy class ids such as `morning-flow`). Billing stays disabled in preview.

**Audio library.** The app still uses expo-av. Migrating to expo-audio needs a new native dependency and a native build, so it was not done here. `docs/NATIVE-AUDIO.md` has the migration plan; `services/voice/voicePlayer.ts` is the single place to change.

**Art gaps.** No new art was commissioned. Pose illustrations come from the existing set. Steps with no suitable illustration use a clean theme-A typographic pose card instead of a wrong image (`art: null` in the source; the list is generated below).

### Art gaps (48 movements use the typographic card)

| Movement | Used in |
|---|---|
| Ankle circles | desk-hips |
| Open the chest | desk-endofday, desk-shoulders |
| Calf raises | desk-afterlunch |
| Seated cat and cow | desk-spine |
| Sit back to the chair | desk-afterlunch |
| Chin tuck | desk-neck |
| Hands behind | desk-shoulders |
| Close the laptop | desk-endofday |
| Hands on the desk | desk-endofday, desk-stand |
| Eagle arms, left | desk-shoulders |
| Eagle arms, right | desk-shoulders |
| Sit back and sigh | desk-endofday |
| Eye circles | desk-eyes |
| Near and far | desk-eyes |
| Open and blink | desk-eyes |
| Palming | desk-eyes |
| Look far | desk-eyes |
| Figure four, left | desk-hips |
| Figure four, right | desk-hips |
| Fists and fingers | desk-wrists |
| Fold forward | desk-hips, desk-spine |
| Left forearm, palm down | desk-wrists |
| Right forearm, palm down | desk-wrists |
| Left forearm, palm up | desk-wrists |
| Right forearm, palm up | desk-wrists |
| Shake out | desk-wrists |
| Seated march | desk-hips |
| Ear to left shoulder | desk-endofday, desk-neck |
| Ear to right shoulder | desk-endofday, desk-neck |
| Soften | desk-neck |
| Look over left shoulder | desk-neck |
| Look over right shoulder | desk-neck |
| Palms together | desk-wrists |
| Release | desk-shoulders |
| Roll up | desk-spine |
| Settle | desk-hips, desk-neck, desk-shoulders |
| Settle and lengthen | desk-spine |
| Shoulder rolls | desk-endofday, desk-shoulders |
| Shoulder lift and drop | desk-shoulders |
| Side bend, left | desk-spine |
| Side bend, right | desk-spine |
| Sit tall | desk-hips |
| Open the chest | desk-stand |
| March on the spot | desk-afterlunch |
| Seated twist, each side | desk-endofday |
| Twist, left | desk-spine |
| Twist, right | desk-spine |
| Wrist circles | desk-wrists |
