# Voice and guided audio handbook

Handover for anyone (human or agent) who picks up Praani's spoken audio. Status below is as of 15 Oct 2026 (IST). No keys appear in this file. Never paste one here.

## 1. The three kinds of spoken audio

| Kind | What it is | Source of truth | Build command |
|---|---|---|---|
| **Resets** | Long guided tracks (about 45 to 75 s for new ones, never over 90 s), plus course/program intros. The 23 original founder tracks are untouched. | `docs/track-intake-template.csv` (one row per track), originals in `audio-source/resets/` | `npm run build:resets`, check with `npm run check:resets` |
| **Yoga guided sessions** | 14 sessions (desk, morning, evening, night). Short clips, one per pose step, positioned by a timer. | `data/yoga/voice/yoga-voice-source.json` | `npm run build:yoga-voice`, check with `npm run check:yoga-voice` |
| **Breathe cues** | Spoken "in / hold / out" cues timed to the breathing ring, plus an intro per technique and an outro. | The `breathe` block of the same `yoga-voice-source.json` | Same `build:yoga-voice` |

## 2. The voice

- Voice **Callirrhoe**, model `gemini-2.5-flash-preview-tts`, single speaker, neutral Indian English. Locked by the founder. Do not mix voices inside the catalogue. Changing model or voice means re-rendering the whole catalogue after an A/B (see `docs/content-v2/VOICE-SPEC.md`).
- Production render prompt (locked, identical for resets, yoga and Breathe): "Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line."
- Post-processing (all by script, never by hand):
  - one sentence per request line, silences stretched after render (sentence 0.55 s, short 0.6, medium 0.85, long 1.2);
  - tempo `atempo 0.92`;
  - speech check by transcript (whisper) so a clip that says the wrong thing fails;
  - loudness -16 LUFS, true peak at or below -1.5 dBTP, MP3 64 kbps mono 44.1 kHz.
- Resets keep a 0.6 s lead-in and 1.5 s tail. **Yoga/Breathe clips are cut tight** (0.02 s lead, 0.08 s tail) because the session timer positions them.
- Rules for copy inside clips: no ellipses, no CAPS, no medical claims, safe-line text for "skip what does not feel right today".

## 3. Clip naming

Clip id = file name in `assets/audio/yoga/<id>.mp3`.

| Prefix | Meaning |
|---|---|
| `i-<session>` | session intro |
| `o-<session>` | session outro |
| `m-<move>` | a desk/morning movement cue (enter cue of a step). One clip can be shared by several sessions (`uses` lists them). |
| `h-<pose>` | a floor/held pose cue (full sessions) |
| `b-in`, `b-hold`, `b-out`, `b-sigh`, `b-hum`, `b-in-short`, `b-in-more` | Breathe phase cues |
| `b-mid-hold`, `b-mid-out` | Breathe halfway cues (phases of 7 s or more) |
| `b-intro`, `b-outro` | generic Breathe intro (fallback) and outro |
| `bi-<technique>` | Breathe intro for one technique |

Each clip in the source JSON has `text`, `kind` (`enter`, `hold`, `intro`, `outro`), `maxSec` (hard length cap so a cue never outruns its step), `prio` (render order) and `group` (`yoga` or `breathe`).

Generated files (do not edit by hand): `assets/audio/yoga/*.mp3`, `assets/audio/yoga/manifest.json` (durations), `data/yoga/voice/yogaVoiceAudio.ts` (the require map; lists only clips that passed QA), `docs/YOGA-VOICE-QUEUE.md` (what is left), `docs/YOGA-VOICE-TRANSCRIPTS.md` (what QA heard). Working files live in `audio-source/yoga/` (not shipped).

## 4. The build and check scripts, in order

1. Edit the source (`yoga-voice-source.json`, or the CSV for resets).
2. `npm run check:yoga-voice` : validates what exists, **spends no API requests**. Prints "rendered N/161, pending M, problems P".
3. `npm run build:yoga-voice` : renders only what is missing, resumable. It skips clips whose hash (model + voice + prompt + text) is unchanged, so editing a line re-renders only that line. Flags: `--limit 40` (stop after 40 good clips), `--only m-settle,b-in`, `--force`, `--check`.
   - Render order: whole sessions first in release order (the three free ones first: Neck Release, Between Meetings, Morning Wake-Up; then the rest of the desk set; then morning/evening/night), Breathe cues alongside. A clip shared by several sessions renders with the first session that needs it.
   - On a daily-quota 429 it stops, rewrites `docs/YOGA-VOICE-QUEUE.md` and exits 2. Per-minute 429s are waited out.
   - The key comes from the `GEMINI_API_KEY` environment variable only. It is never printed or written to a file.
   - Python with the QA dependencies is found by `scripts/build-yoga-voice.js` (env `YOGA_VOICE_PYTHON`, then `.venv-yoga-voice`, then `/workspace/venv`, then `python3`). `ffmpeg` and `ffprobe` must be on PATH.
4. `npm run check:yoga-voice` again, then `npx tsc --noEmit`, `npx jest`, and commit the new mp3s, manifest, `yogaVoiceAudio.ts`, queue and transcript docs together.
5. For resets: `npm run build:resets`, then `npm run check:resets` (75 tracks valid at the time of writing).

## 5. How cues stay in sync with the screen

**One clock drives everything.** `engine/voiceSessionClock.ts` is a pure, deterministic timer (injectable time source). It emits `onStep`, `onHold`, `onSideSwitch`, `onComplete`. `hooks/useVoiceSessionRun.ts` listens to those events and only then plays audio (chime at step start, the enter cue 0.6 s later, the hold cue at `holdAtSec`, a switch chime half-way through two-sided steps). Voice, chime and haptics never run their own timers, so pause, resume, skip and back cannot drift the sound away from the pose on screen.

- `services/voice/voicePlayer.ts` plays one voice clip at a time (a new cue cuts the old one, so two clips never overlap). It never throws. Clip lengths come from `assets/audio/yoga/manifest.json`.
- `maxSec` per clip plus a test (`data/yoga/voice/__tests__/voiceSessions.test.ts`) check that every cue fits inside its step's time on screen. All 23 checks pass.
- **Breathe**: `utils/breatheVoicePlan.ts` maps a technique's phases (slot 0 inhale, 1 hold, 2 exhale, 3 hold) to clips. A cue fires at the same instant the ring starts moving. A halfway cue fires only on phases of 7 s or more. If the app's real phase timings differ from what the clips were written for, the plan returns no cue (silent rather than wrong). A technique speaks only when **every** phase cue it needs and the outro are rendered; the per-technique intro falls back to the generic `b-intro`.
- Mix (`services/voice/voiceMix.ts`, `hooks/useVoiceMix.ts`): Voice / Chime / Music toggles, stored per scope. Voice defaults ON, chime OFF, music optional per session.
- Known small gaps: the halfway cue can still drift by a few tens of milliseconds on slow devices; expo-av is still used (move to expo-audio is queued).

## 6. The headphones screen

Before every guided session (yoga, Breathe, resets) a calm screen says to put earbuds in: one line, one Start button, plus quiet "Skip" and "Don't show again". Component `components/ds/HeadphonesGate.tsx`, rule in `services/headphonesGate.ts` (key `@praani/headphonesGate`): show unless the user opted out or already saw it today (once per day). Test: `__tests__/headphonesGate.test.ts`. The QA scripts pre-set opt-out so shots are not blocked.

## 7. The daily cap (why rendering takes days)

- Google allows about **100 requests per day for this TTS model, per Google project**. About 96 are usable in practice because some responses come back empty and are retried.
- The founder's two keys belong to the **same project**, so they share one cap. A prepaid or paid key does not raise it; the limit is tied to the model and project, not the plan.
- The cap resets at Pacific midnight, **about 12:30 PM IST**. Next reset: 16 Oct 2026, about 12:30 PM IST.
- A key from a **second Google project** doubles throughput (split clips across two daily caps). Alternative: ask Google about a higher tier for this model.
- To run with another key, set `GEMINI_API_KEY` in the shell environment for that command only. Do not store it in the repo or print it.

## 8. What is rendered and what is pending (15 Oct 2026)

- Yoga: **54 of 161** clips rendered and QA-passed, **107 pending**, 0 problems. 14 sessions exist. No session is fully voiced yet, so **no yoga session is visible to real users**. Missing counts per session: Neck Release 7, Shoulders 6, Wrists 10, Spine 8, Hips 10, Eyes 7, Stand 10, Between Meetings 5, After Lunch 9, End of Day 8, Morning Wake-Up 7, Morning Flow 15, Evening Wind-down 9, Night Restorative 8 (clips shared between sessions are counted in each).
- Breathe: 7 of 8 techniques already speak (Box, Deep calm, Coherent, Diaphragmatic, Ujjayi, Bhramari, Long exhale).
- Resets: 75 tracks valid (23 originals untouched plus the new set). Three newest (Joining in a Minute, After the Meeting Ends, Close the Laptop) still need a human listen before release.

### Missing Breathe clips
- `b-in-short` and `b-in-more` (needed by **Physiological sigh**, the only technique that is still silent).
- `bi-box`, `bi-ujjayi`, `bi-bhramari` (per-technique intros; those techniques fall back to the generic `b-intro` until rendered).

## 9. The release rule

A yoga session appears in the app **only when every clip it uses is rendered and has passed QA** (`isVoiceSessionReady` in `data/yoga/voice/voiceSessions.ts`; `yogaVoiceAudio.ts` lists only passed clips). A Breathe technique speaks only when all its phase cues exist. The Home "Move" card and the yoga hub's voice shelves are hidden until at least one session is released; the hub then shows the illustrated pose-by-pose classes only (no empty shelf, no third-party video).

## 10. QA flag `?voiceqa=1`

Web only. Append `?voiceqa=1` to any URL to list **all** sessions, including unreleased ones, so layouts and timing can be reviewed before the audio is complete. Missing clips are simply silent. Never share a link with this flag to users. Other QA params used by the shot scripts: `?plan=free`, `?at=HH:MM` and `?day=YYYY-MM-DD` (fake the clock for the time-matched Move card).

## 11. The scheduled resume routine

A scheduled routine, set up by the Praani agent, re-runs `npm run build:yoga-voice` after the cap resets (first run due about 12:30 PM IST on 16 Oct), commits new clips and pushes to `preview/content-v2`. With one project's cap and some retries, expect about two days to finish the remaining 107. If the routine ever stops, run the command by hand with the key in the environment, then follow section 4 steps 4 to 5. Before release, a human should listen to at least the three free sessions end to end.

## 12. Adding a new yoga session

1. In `yoga-voice-source.json`, add an object to `sessions` (copy `desk-neck`): `id`, `name`, `family` (`desk` or other), `place`, `summary`, `skip` text, `free` (true only for the three free ones), `musicDefault`, `when` (time-of-day tags), `totalSec`, `intro`, `outro`, and `steps` (`key`, `name`, `sec`, `art`, `side` none/left/right, `enter`, optional `hold`, `holdAtSec`, `sideSwitchAtSec`).
2. For every new `enter`/`hold`/`intro`/`outro` id, add an entry to `clips` with `text`, `kind`, `maxSec` (shorter than the step), `prio`, `group`, `uses`. Reuse an existing clip id wherever the words are the same.
3. Add the session id to the release order list in `scripts/build_yoga_voice.py` (the `rel` list in `order()`), so it renders as a whole.
4. Make sure the step durations sum to `totalSec` and each cue fits (run jest; the voice-session tests check this).
5. Run `check:yoga-voice`, `build:yoga-voice`, `check:yoga-voice`, tsc, jest. The session shows in the app only after all its clips pass.
6. Add a free/paid decision to `docs/FREE-VS-PAID-2026-10-15.md` if it changes.

## 13. Adding a new Breathe technique voice

1. Define the technique in `data/breathingTechniques` with its phase timings.
2. Add `breathe.<technique-id>` in the source JSON: `steps` (phase lengths in ms, **must equal the app's real timings** or it stays silent), `intro` (a `bi-<id>` clip), `cues` (clip id per slot: inhale, hold, exhale, hold, or `null`), `mids` (halfway clip per slot, only for phases of 7 s or more).
3. Add any new clips to `clips` (group `breathe`). Prefer the shared `b-in`, `b-hold`, `b-out`.
4. Build, check, jest (`utils/__tests__/breatheVoicePlan.test.ts` covers the plan), and look at the ring with the Voice toggle on.

## 14. Adding a new reset

Add a row to `docs/track-intake-template.csv`, drop the original audio in `audio-source/resets/`, run `npm run build:resets` then `npm run check:resets`. New tracks are 45 to 75 s, never over 90 s. See `docs/ADD-A-TRACK.md`.

## 15. Safety rules for this folder

- Never print, log, commit or write a `GEMINI_API_KEY` (or any key).
- Do not change the 23 original founder tracks.
- No third-party recordings, no reference to any other app's content.
- Wording in clips and docs avoids "meditation" framing and any benefits/finance wording the founder banned.
