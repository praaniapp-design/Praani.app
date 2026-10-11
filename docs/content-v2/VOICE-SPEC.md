# Praani Voice Spec v2: Google Gemini TTS

This spec applies to every v2 reset and program clip. **Locked (founder, 2026-10-11): voice `Callirrhoe`, model `gemini-2.5-flash-preview-tts`, single speaker**, which is what all 9 batch-1 tracks were rendered with (`_gen/tts_render_batch.py`). Batch 2, every program intro and the completion clips use exactly the same voice, model and render prompt. Only switch model (e.g. to `gemini-2.5-pro-preview-tts` or `gemini-3.1-flash-tts-preview`) for the *whole* catalogue at once, after an A/B against batch 1. Record voice and model in each track's CSV notes.

## 1. The sound we want
A capable colleague, maybe a senior someone trusts, talking to one person at their desk. It is warm and grounded, with an unhurried pace and a slight smile in the voice, and clear rather than breathy. It must **not sound sleepy**, not like a meditation teacher, not like a radio ad, and not like a customer-care IVR. The accent is neutral Indian English, the kind you hear from an educated urban professional in Bengaluru, Mumbai or Delhi, without heavy regional colour.

Target pace is **115–125 wpm** (the current tracks run at 140–170). Pauses come from punctuation and a few tags. No pause should last longer than ~1.5 s, except the deliberate "do this now" gaps (2–3 s, made with stacked `[long pause]`).

## 2. Voice candidates to audition
Listen to the same test script (§6) in each voice. The descriptors are Google's own labels plus what to listen for:

| Voice | Google label | Gender read | Why audition / risk |
|---|---|---|---|
| **Callirrhoe** | Easy-going | female | Relaxed and conversational. Chosen by the founder for batch 1. **Primary**: all 9 batch-1 tracks are rendered in it (Gemini 2.5 Flash TTS). |
| Sulafat | Warm | soft female, low-mid | Warmest of the set and conversational. Close to the existing voice's pitch range (~160–190 Hz median). Was the first pick before batch 1; now **backup #1**. |
| Achernar | Soft | soft female | Gentle and intimate, very good for night. Risk: can drift sleepy/whispery at slow pace. Backup #2. |
| Vindemiatrix | Gentle | female | Kind and composed, with a slightly more "narrator" feel. Good second backup. |
| Despina | Smooth | female | Polished and even. Can sound like a corporate explainer. |
| Aoede | Breezy | female | Light and friendly. May be too bright or casual for night tracks. |
| Kore | Firm | female | Confident and clear. Good for the "shift" sections but too firm overall. |
| Umbriel | Easy-going | male, soft | Most gender-neutral-feeling of the male voices: relaxed and warm. Best male option. |
| Algieba | Smooth | male | Calm and smooth, with a deeper register. Good if you want a male alternative. |
| Iapetus | Clear | male | Very intelligible, a little neutral/informative. |
| Enceladus | Breathy | male | Intimate but breathy. Risks sounding like a meditation app, so avoid it as primary. |

**Decision (updated 2026-10-11):** the primary is **Callirrhoe**, the voice every batch-1 track was rendered in (`_gen/tts_render_batch.py`). The backups are Sulafat, then Achernar. Batch 2 and all program intros must use Callirrhoe too. If a male or more neutral voice is ever wanted, use **Umbriel**. Do not mix voices inside the catalogue or inside a program.

## 3. Render prompt

**3a. Production prompt (locked, used by `_gen/tts_render_batch.py`; batch 2 must use it unchanged):**
```
Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.
```
The script strips the soft style tags (`[gently]`, `[warmly]`, `[a little firmer]`, `[steady]`, `[brighter]`), sends one sentence per line, then stretches the silences after render to these targets: sentence 0.55 s · short 0.6 s · medium 0.85 s · long 1.2 s · 2×long 2.4 s · 3×long 3.0 s. That is why rendered tracks come in at about **0.91×** the script estimate plus the 2.1 s pads. The section tags still direct a human reviewer and the long-form prompt below.

**3b. Long-form style prompt (AI Studio manual renders and re-takes only)**, pasted into the style/instructions field:

```
You are a calm, capable senior colleague speaking to one person at their desk in an Indian office.
Speak in natural Indian English with a neutral, educated urban accent. Warm, grounded, unhurried,
conversational, with a slight smile in the voice. Not sleepy, not whispery, not dramatic, not like
a meditation teacher or an advertisement. Pace about 120 words per minute. Let commas and full
stops breathe naturally; honour every [short pause], [medium pause] and [long pause] exactly.
Do not read anything in square brackets aloud. Bracketed words like [gently], [warmly],
[a little firmer], [steady], [brighter] are delivery directions for the sentence that follows.
Sentences end settled and downward, never sing-song. Keep volume and closeness consistent from
start to end.
```
Append the single **Track context** line from each script file under it.

## 4. Pause and markup conventions
| Mark in script | Effect | Use for |
|---|---|---|
| `,` | ~0.2 s natural | normal phrasing |
| `.` | ~0.4–0.5 s | between thoughts. **Prefer full stops over ellipses.** |
| `[short pause]` | ~0.25 s | after a recognition line, before a key phrase |
| `[medium pause]` | ~0.5 s | between instructions, after a question |
| `[long pause]` | ~1 s | after a physical instruction (the listener does it) |
| `[long pause] [long pause]` | ~2–3 s | "write it down now" gaps. Max 3 stacked. |
| `…` ellipsis | **Do not use.** Gemini reads it as hesitation or trailing off. | — |
| Quoted example speech | Write it as plain words with no quote marks, e.g. `By when exactly do you need this?` The voice reads it as natural speech. | example lines |
| CAPS / italics | Never. | — |

Pause budget: marked pauses should total **≤6 s per track** (batch 1 runs 2.3–5.0 s). If a track feels slow, remove tags before changing the prompt.

## 5. Per-section modulation
Each section opens with a soft direction tag. The arc rises gently in energy and firms up in the middle:

| Section | Tag | Delivery |
|---|---|---|
| Recognise | `[gently]` | Softest. Slightly lower and slower. Matches the listener's state. |
| Normalise | `[warmly]` | Warm, a little reassurance, a slight smile. |
| Psychological shift | `[a little firmer]` | Clearer and more definite. Lands the key line with a small pause before it. Not louder. |
| Practical instruction | `[steady]` | Plain, even and unhurried. Leaves room in the pauses for the listener to act. |
| Forward action | `[brighter]` | A touch more lift and forward energy. For night tracks "brighter" means warmer, not louder. The final sentence ends down. |

If Gemini reads a tag aloud or over-acts it, delete the four soft tags and keep only the pause tags. The base prompt carries the tone well enough on its own.

## 6. Audition script (use for all voices, ~25 s)
```
[gently] Your message is written. [short pause] And something in you wants one more look. [warmly] That's worth listening to. [a little firmer] Once it's sent, it gets read the way they read it. [steady] Rest your hands on the desk for a moment. [long pause] [brighter] Read it once. Then send it, and move on.
```
Score each voice from 1 to 5 on: warmth, clarity on earbuds, sounds like a colleague (not a teacher), not sleepy, Indian English natural, and pause obedience. Pick the highest total, and break ties on clarity on earbuds.

## 7. Render settings and mastering
- **Render:** 3 takes per script and keep the best. If a single take has one bad sentence, re-render the whole track rather than splicing sections, so the prosody stays continuous. Split into section renders only when one section keeps failing, and then stitch with 0.3–0.4 s room-tone gaps.
- **Export:** WAV (AI Studio gives 24 kHz mono PCM). Don't add music or normalise by hand.
- **Mastering** (done automatically by `npm run build:resets`): trim leading/trailing silence, **0.6 s pre-roll, 1.5 s post-roll** of silence, **−16 LUFS integrated, ≤ −1.5 dBTP true peak**, 64 kbps CBR **mono MP3**. LRA ≤7 LU is the target, and a calm read sits around 4–6.
- **Length gate:** a mastered file over **90 s** is rejected. Over 75 s means trim the script.

## 8. QA checklist (every render, before it goes in `audio-source/resets/`)
1. ☐ Duration: mastered file 47–77 s (45–75 s spoken + 2.1 s pads). Hard fail above 90 s.
2. ☐ Pace sounds like 115–125 wpm. Check: words ÷ (spoken seconds − marked pauses) × 60.
3. ☐ No bracket text spoken aloud. No added words, skipped words or changed numbers/times ("ten to eleven", "by three").
4. ☐ Indian English natural: no American "r"-heavy or British RP drift, and Indian names and words said correctly.
5. ☐ Tone: not sleepy, not whispery, not salesy. Recognise is softer and Forward is brighter (the change is audible).
6. ☐ Pauses: each `[long pause]` after an instruction is audibly there, and nothing over ~3 s.
7. ☐ No clicks, breaths louder than speech, mouth noise, robotic artefacts or pitch wobble. Listen on the Praani TWS earbuds **and** a phone speaker.
8. ☐ Ending: the last sentence ends settled (not rising), followed by ≥1.5 s of silence in the mastered file.
9. ☐ Build output: LUFS −16 ±0.5, true peak ≤ −1.5 dBTP. `npm run check:resets` passes.
10. ☐ Consistency: A/B with the previous v2 track. Same voice, closeness and loudness.
11. ☐ Transcript saved to `docs/reset-transcripts/<id>.txt` matches what was said.
