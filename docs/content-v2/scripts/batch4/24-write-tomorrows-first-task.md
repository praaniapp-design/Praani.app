# 24 · Write Tomorrow's First Task

```spec
id:              write-tomorrows-first-task
type:            RESET (night; sleep wind-down series 2/3)
series:          Sleep wind-down for work stress, part 2 of 3
time window:     Night 20–24. Time-locked: yes.
user state:      Mind running through tomorrow's list.
workplace:       Evening or in bed, a notes app or paper within reach.
mechanism:       Writing a specific to-do list before bed shortens the time to fall asleep (Scullin 2018). Naming only the first task shrinks the list to one start.
before-state:    The whole of tomorrow loading at once.
after-state:     One first task written, the rest allowed to wait.
grounding cue:   Write tomorrow's first task on paper or in your notes app
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    99
marked pauses:   2.50 s
est. duration:   script estimate 52 s at 120 wpm → calibrated 49 s mastered file
words to avoid:  deep breath, close your eyes, 'you will sleep', relax every muscle, count down
final action:    Write only the first task for tomorrow and where you will start.
tags:            time_blocks=evening|night; time_locked=yes; intents=cant_switch_off; moods=worried|overwhelmed; situations=switch_off|too_much; needs=let_go|clear; explore_group=life; explore_rank=11; related=before-sleep-park-tomorrow|too-much-to-do
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, a little knowing.*  (17 words, ~9 s)

Tomorrow has already started in your head. [short pause] The meetings, the inbox, the things you haven't answered yet.

### Normalise — *Warm.*  (25 words, ~12 s)

That's how a busy week feels at the end of the day. Your mind is trying to hold all of it so you don't forget.

### Shift — *Slightly firmer.*  (24 words, ~12 s)

You don't have to hold it. Paper can hold it better. [short pause] And you don't need the whole list tonight, only the very first thing.

### Practical — *Steady; real gaps for writing.*  (21 words, ~12 s)

Pick up a pen, or open your notes. Write tomorrow's first task, and where you'll start. [long pause] [long pause] Only that. Not the list.

### Forward — *Warmer, settled end.*  (12 words, ~6 s)

That's tomorrow's start, written down. Your mind can stop guarding it now.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] Tomorrow has already started in your head. [short pause] The meetings, the inbox, the things you haven't answered yet. [warmly] That's how a busy week feels at the end of the day. Your mind is trying to hold all of it so you don't forget. [a little firmer] You don't have to hold it. Paper can hold it better. [short pause] And you don't need the whole list tonight, only the very first thing. [steady] Pick up a pen, or open your notes. Write tomorrow's first task, and where you'll start. [long pause] [long pause] Only that. Not the list. [brighter] That's tomorrow's start, written down. Your mind can stop guarding it now.
```

## QA notes
- Grounding cue: **Write tomorrow's first task on paper or in your notes app**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
