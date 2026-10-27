# 31 · Desk Neck Release

```spec
id:              desk-neck-release
type:            RESET (desk micro-break; under a minute)
series:          Desk micro-breaks, part 3 of 4
time window:     Any working hour. Not time-locked.
user state:      Neck stiff from phone and screen.
workplace:       Seated, hands free.
mechanism:       Gentle sustained lateral neck stretch with a relaxed opposite shoulder reduces perceived tension from static screen posture.
before-state:    Stiff neck, raised shoulders.
after-state:     Both sides stretched gently, shoulders lowered.
grounding cue:   Tilt your ear toward your shoulder, one side then the other
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    93
marked pauses:   4.25 s
est. duration:   script estimate 51 s at 120 wpm → calibrated 48 s mastered file
words to avoid:  close your eyes, deep breath, crack, force, pain claims, medical claims
final action:    Tilt your ear toward each shoulder, gently, a few seconds each side.
tags:            time_blocks=midday|afternoon; time_locked=no; intents=drained; moods=drained|upset; situations=low_energy; needs=calm|get_going; explore_group=mind; explore_rank=17; related=desk-posture-reset|60-second-reset
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, quick.*  (16 words, ~8 s)

Your neck has been holding your head forward for a long while. [short pause] It probably feels stiff.

### Normalise — *Warm.*  (23 words, ~12 s)

The head weighs about as much as a bowling ball. A screen asks your neck to hold it at an angle all day.

### Shift — *Slightly firmer.*  (19 words, ~10 s)

A small, slow stretch is enough. There's no need to push. Stop wherever it feels like a gentle pull.

### Practical — *Steady; real gaps.*  (19 words, ~14 s)

Tilt your right ear toward your right shoulder. Stay there. [long pause] [long pause] Come back to centre, and do the left side. [long pause] [long pause]

### Forward — *Brighter.*  (16 words, ~8 s)

Good. Let your shoulders sit a little lower than they were. If anything hurts, ease off.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] Your neck has been holding your head forward for a long while. [short pause] It probably feels stiff. [warmly] The head weighs about as much as a bowling ball. A screen asks your neck to hold it at an angle all day. [a little firmer] A small, slow stretch is enough. There's no need to push. Stop wherever it feels like a gentle pull. [steady] Tilt your right ear toward your right shoulder. Stay there. [long pause] [long pause] Come back to centre, and do the left side. [long pause] [long pause] [brighter] Good. Let your shoulders sit a little lower than they were. If anything hurts, ease off.
```

## QA notes
- Grounding cue: **Tilt your ear toward your shoulder, one side then the other**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
