# 28 · The Night Before a Deadline

```spec
id:              the-night-before-a-deadline
type:            RESET (deadline crunch)
series:          Appraisal and deadline pack
time window:     Evening or night. Not time-locked.
user state:      Deadline tomorrow; too much left, tempted to work until very late.
workplace:       Late evening, laptop open, tired.
mechanism:       Prioritisation under time pressure (a short must-do list) and a defined stopping point protect tomorrow's performance more than extra tired hours.
before-state:    Everything feels equally urgent and unfinished.
after-state:     Three must-dos ordered, a stop time chosen.
grounding cue:   Write the three must-dos in order
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    98
marked pauses:   3.25 s
est. duration:   script estimate 52 s at 120 wpm → calibrated 50 s mastered file
words to avoid:  deep breath, close your eyes, 'all-nighter', 'push through', hustle, shoulders
final action:    Write the three things that must be done, in order, and pick a stop time.
tags:            time_blocks=evening|night; time_locked=no; intents=urgent; moods=overwhelmed|worried; situations=urgent|too_much; needs=clear|calm; explore_group=work; explore_rank=22; related=when-everything-feels-urgent|too-much-to-do
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, steady, matches tired.*  (20 words, ~10 s)

The deadline is tomorrow, and there's more left than there are hours. [short pause] Everything on the list is shouting at once.

### Normalise — *Warm.*  (15 words, ~8 s)

That's how the night before always feels. Your mind treats every item as equally dangerous.

### Shift — *Slightly firmer.*  (17 words, ~8 s)

It isn't. Some things will make or break tomorrow, and the rest only feel like they will.

### Practical — *Steady; real gaps.*  (33 words, ~20 s)

Write down only the three things that must be done for this to count as delivered. [long pause] [long pause] Put them in order. Then pick a time tonight when you'll stop, and write that down too. [long pause]

### Forward — *Brighter, settled end.*  (13 words, ~6 s)

Three things, one order, one stop time. Start with the first one now.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] The deadline is tomorrow, and there's more left than there are hours. [short pause] Everything on the list is shouting at once. [warmly] That's how the night before always feels. Your mind treats every item as equally dangerous. [a little firmer] It isn't. Some things will make or break tomorrow, and the rest only feel like they will. [steady] Write down only the three things that must be done for this to count as delivered. [long pause] [long pause] Put them in order. Then pick a time tonight when you'll stop, and write that down too. [long pause] [brighter] Three things, one order, one stop time. Start with the first one now.
```

## QA notes
- Grounding cue: **Write the three must-dos in order**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
