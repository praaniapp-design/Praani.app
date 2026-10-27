# 19 · Working Late Again

```spec
id:              working-late-again
type:            RESET
time window:     Evening 17–21 and night 21–5. Time-locked: yes.
user state:      Still working well past the planned end; tired; 'one more thing' loop.
workplace:       8–11 pm at home on the laptop, or late in an emptying office.
mechanism:       Self-set stopping rule ('good enough for today') ends open-ended work; writing where to restart closes the loop (Zeigarnik) so it doesn't intrude at night; a stated stop time is an implementation intention.
before-state:    Tired, no end in sight, guilt about stopping.
after-state:     Stopping point chosen, restart line written, stop time committed.
grounding cue:   Turn your screen brightness down a notch (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    131
marked pauses:   3.75 s
est. duration:   script estimate 69 s at 120 wpm → calibrated 65 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, feet on the floor, 'work-life balance', hustle, 'you deserve rest'
final action:    Write one restart line for tomorrow and set a stop time; close the laptop at that time.
tags:            time_blocks=evening|night; time_locked=yes; intents=cant_switch_off; moods=drained|overwhelmed; situations=switch_off|too_much; needs=let_go|clear; explore_group=life; explore_rank=6; related=end-of-the-day-leave-work-where-it-is|before-sleep-park-tomorrow
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, low, late-evening; not sleepy.*  (16 words, ~8 s)

It's later than you meant to be working. [short pause] Again. And there's still more you could do.

### Normalise — *Warm.*  (16 words, ~8 s)

That happens when work has no natural end. [short pause] There's always one more mail, one more fix.

### Shift — *Slightly firmer; land 'good enough for today'.*  (23 words, ~12 s)

So the end has to be something you choose. Not when everything's done, because it never is. [short pause] When it's good enough for today.

### Practical — *Steady.*  (54 words, ~30 s)

First, turn your screen brightness down a notch. [long pause] Now pick your stopping point. Finish this one piece, or stop where you are. [medium pause] Before you close, write one line. Where you'll start tomorrow. [long pause] That line keeps it from running in your head tonight. Then set a time. I stop at nine thirty. [short pause] And mean it.

### Forward — *Warmer (evening 'brighter').*  (22 words, ~11 s)

When that time comes, close the laptop. [short pause] The work will be there tomorrow, and so will you, with more energy for it.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> Still working well past the planned end; tired; 'one more thing' loop. End on the final sentence settled, not rising.

```tts
[gently] It's later than you meant to be working. [short pause] Again. And there's still more you could do. [warmly] That happens when work has no natural end. [short pause] There's always one more mail, one more fix. [a little firmer] So the end has to be something you choose. Not when everything's done, because it never is. [short pause] When it's good enough for today. [steady] First, turn your screen brightness down a notch. [long pause] Now pick your stopping point. Finish this one piece, or stop where you are. [medium pause] Before you close, write one line. Where you'll start tomorrow. [long pause] That line keeps it from running in your head tonight. Then set a time. I stop at nine thirty. [short pause] And mean it. [brighter] When that time comes, close the laptop. [short pause] The work will be there tomorrow, and so will you, with more energy for it.
```

## QA notes
- Grounding cue: **Turn your screen brightness down a notch**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
