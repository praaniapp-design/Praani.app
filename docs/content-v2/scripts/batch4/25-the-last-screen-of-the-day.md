# 25 · The Last Screen of the Day

```spec
id:              the-last-screen-of-the-day
type:            RESET (night; sleep wind-down series 3/3)
series:          Sleep wind-down for work stress, part 3 of 3
time window:     Night 21–24. Time-locked: yes.
user state:      Scrolling mail or chat late; cannot stop checking.
workplace:       Phone in hand, late evening.
mechanism:       Work-related technology use after hours prevents detachment. A deliberate last check with a stop rule and a boundary line replaces open-ended checking.
before-state:    Checking mail and chat again and again.
after-state:     One last look taken on purpose, then screens down.
grounding cue:   Let your eyes rest on something that is not lit
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    95
marked pauses:   3.25 s
est. duration:   script estimate 51 s at 120 wpm → calibrated 48 s mastered file
words to avoid:  deep breath, close your eyes, digital detox, 'you are addicted', shame about phone use
final action:    Take one last look at what could truly not wait, then put the phone down.
tags:            time_blocks=night; time_locked=yes; intents=cant_switch_off; moods=scattered|worried|drained; situations=switch_off; needs=let_go|calm; explore_group=life; explore_rank=12; related=before-sleep-park-tomorrow|close-the-laptop
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft.*  (16 words, ~8 s)

You're still checking. [short pause] One more look at mail, one more look at chat, just in case.

### Normalise — *Warm, no judgement.*  (13 words, ~6 s)

Almost everyone does it. When work is heavy, checking feels like staying safe.

### Shift — *Slightly firmer.*  (18 words, ~9 s)

But a night-time check almost never changes anything. What it does change is how rested you are tomorrow.

### Practical — *Steady; real gap.*  (34 words, ~20 s)

So take one last look, on purpose. Ask only, is there anything here that truly cannot wait until morning? [long pause] If not, put the screen down. [long pause] Let your eyes rest on something that isn't lit. [long pause]

### Forward — *Warmer, settled end.*  (14 words, ~7 s)

That was the last look. Anything urgent will find a way to reach you.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] You're still checking. [short pause] One more look at mail, one more look at chat, just in case. [warmly] Almost everyone does it. When work is heavy, checking feels like staying safe. [a little firmer] But a night-time check almost never changes anything. What it does change is how rested you are tomorrow. [steady] So take one last look, on purpose. Ask only, is there anything here that truly cannot wait until morning? [long pause] If not, put the screen down. [long pause] Let your eyes rest on something that isn't lit. [long pause] [brighter] That was the last look. Anything urgent will find a way to reach you.
```

## QA notes
- Grounding cue: **Let your eyes rest on something that is not lit**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
