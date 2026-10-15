# 32 · Stand and Walk Break

```spec
id:              desk-stand-and-walk-break
type:            RESET (desk micro-break; under a minute)
series:          Desk micro-breaks, part 4 of 4
time window:     Any working hour. Not time-locked.
user state:      Sitting for hours; low energy, foggy.
workplace:       Desk, room to stand and walk a few steps.
mechanism:       Breaking up prolonged sitting with brief walking lifts energy and attention; a destination (window or water) makes it easy to start.
before-state:    Foggy and heavy after sitting too long.
after-state:     Up, moving, with a change of view.
grounding cue:   Walk to the nearest window and back
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    88
marked pauses:   3.25 s
est. duration:   script estimate 47 s at 120 wpm → calibrated 45 s mastered file
words to avoid:  close your eyes, deep breath, fitness claims, calorie claims, 'burn', medical claims
final action:    Stand up and walk to the nearest window and back.
tags:            time_blocks=midday|afternoon; time_locked=no; intents=drained; moods=drained|stuck; situations=low_energy|cant_start; needs=get_going; explore_group=mind; explore_rank=18; related=get-the-afternoon-back|when-you-feel-drained
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, quick.*  (19 words, ~10 s)

You've been sitting for a long time. [short pause] Your head feels a little foggy, and the next task feels heavy.

### Normalise — *Warm.*  (15 words, ~8 s)

That's what long sitting does. It isn't laziness, and it isn't a lack of focus.

### Shift — *Slightly firmer.*  (19 words, ~10 s)

The quickest fix is also the smallest. You just need to stand up and change what you're looking at.

### Practical — *Steady; real gaps.*  (21 words, ~14 s)

Stand up now. Walk to the nearest window, or the water point. [long pause] [long pause] Look outside for a moment, and then walk back. [long pause]

### Forward — *Brighter, a little lift.*  (14 words, ~7 s)

Good. You'll start the next task with a clearer head than the last one.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] You've been sitting for a long time. [short pause] Your head feels a little foggy, and the next task feels heavy. [warmly] That's what long sitting does. It isn't laziness, and it isn't a lack of focus. [a little firmer] The quickest fix is also the smallest. You just need to stand up and change what you're looking at. [steady] Stand up now. Walk to the nearest window, or the water point. [long pause] [long pause] Look outside for a moment, and then walk back. [long pause] [brighter] Good. You'll start the next task with a clearer head than the last one.
```

## QA notes
- Grounding cue: **Walk to the nearest window and back**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
