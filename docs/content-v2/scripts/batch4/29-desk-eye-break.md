# 29 · Quick Eye Break

```spec
id:              desk-eye-break
type:            RESET (desk micro-break; under a minute, floor 45 s file lock)
series:          Desk micro-breaks, part 1 of 4
time window:     Any working hour. Not time-locked.
user state:      Hours of screen time; eyes dry and tight.
workplace:       Desk, screen on, no need to stop working for long.
mechanism:       The 20-20-20 habit: looking at something far away relaxes the focusing muscles; slow blinking restores the tear film that screen use reduces.
before-state:    Tired, tight, dry eyes after long screen time.
after-state:     Eyes rested after one distance look and ten slow blinks.
grounding cue:   Look at something far away, then blink slowly ten times
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    88
marked pauses:   3.25 s
est. duration:   script estimate 47 s at 120 wpm → calibrated 45 s mastered file
words to avoid:  close your eyes, deep breath, palming, medical claims, 'cure', 'fix your eyesight'
final action:    Look at something far away for twenty seconds, then blink slowly ten times.
tags:            time_blocks=midday|afternoon; time_locked=no; intents=drained; moods=drained|scattered; situations=low_energy|cant_focus; needs=clear|get_going; explore_group=mind; explore_rank=15; related=60-second-reset|when-you-feel-drained
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, quick.*  (17 words, ~9 s)

Your eyes have been on this screen for a long time. [short pause] They feel dry, a little tight.

### Normalise — *Warm.*  (16 words, ~8 s)

When we stare at a screen we blink far less. That's why it feels like this.

### Shift — *Slightly firmer.*  (14 words, ~7 s)

So let's give them a short break right now. It takes under a minute.

### Practical — *Steady; real gaps.*  (29 words, ~18 s)

Look up from the screen, at something as far away as you can see. A window, a wall at the far end, the sky. [long pause] [long pause] Now blink slowly. Ten times. [long pause]

### Forward — *Brighter.*  (12 words, ~6 s)

Better. Do this once every hour, and your afternoon will feel lighter.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] Your eyes have been on this screen for a long time. [short pause] They feel dry, a little tight. [warmly] When we stare at a screen we blink far less. That's why it feels like this. [a little firmer] So let's give them a short break right now. It takes under a minute. [steady] Look up from the screen, at something as far away as you can see. A window, a wall at the far end, the sky. [long pause] [long pause] Now blink slowly. Ten times. [long pause] [brighter] Better. Do this once every hour, and your afternoon will feel lighter.
```

## QA notes
- Grounding cue: **Look at something far away, then blink slowly ten times**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
