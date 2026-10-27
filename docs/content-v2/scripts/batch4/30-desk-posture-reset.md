# 30 · Desk Posture Reset

```spec
id:              desk-posture-reset
type:            RESET (desk micro-break; under a minute)
series:          Desk micro-breaks, part 2 of 4
time window:     Any working hour. Not time-locked.
user state:      Slumped forward after a long stretch; neck and back tight.
workplace:       Seated at the desk, chair with a back.
mechanism:       Frequent small posture changes reduce static loading; resetting the hips in the chair makes the rest of the spine easier to hold.
before-state:    Hunched, jaw forward, tight upper back.
after-state:     Seated in a supported, upright position.
grounding cue:   Slide your hips back in the chair until your back touches it
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    93
marked pauses:   3.25 s
est. duration:   script estimate 50 s at 120 wpm → calibrated 47 s mastered file
words to avoid:  close your eyes, deep breath, medical claims, 'fix your posture forever', pain claims
final action:    Slide your hips back until your back touches the chair, then sit tall.
tags:            time_blocks=midday|afternoon; time_locked=no; intents=drained; moods=drained|scattered; situations=low_energy|cant_focus; needs=get_going|clear; explore_group=mind; explore_rank=16; related=desk-eye-break|60-second-reset
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, quick.*  (14 words, ~7 s)

Notice how you're sitting right now. [short pause] Chances are you've drifted forward, toward the screen.

### Normalise — *Warm.*  (12 words, ~6 s)

Everyone does it when they're absorbed. Your body just follows your attention.

### Shift — *Slightly firmer.*  (16 words, ~8 s)

You don't need a perfect posture. You just need a different one than the last hour.

### Practical — *Steady; real gaps.*  (34 words, ~20 s)

Slide your hips back in the chair, until your back touches it. [long pause] Now lift the top of your head, as if a string is pulling it up. [long pause] Roll your shoulders back and down, once. [long pause]

### Forward — *Brighter.*  (17 words, ~8 s)

That's it. If anything hurts, skip it. Set a reminder to change position again in an hour.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] Notice how you're sitting right now. [short pause] Chances are you've drifted forward, toward the screen. [warmly] Everyone does it when they're absorbed. Your body just follows your attention. [a little firmer] You don't need a perfect posture. You just need a different one than the last hour. [steady] Slide your hips back in the chair, until your back touches it. [long pause] Now lift the top of your head, as if a string is pulling it up. [long pause] Roll your shoulders back and down, once. [long pause] [brighter] That's it. If anything hurts, skip it. Set a reminder to change position again in an hour.
```

## QA notes
- Grounding cue: **Slide your hips back in the chair until your back touches it**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
