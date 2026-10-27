# 20 · After the Meeting Ends

```spec
id:              after-the-meeting-ends
type:            RESET (workday moment: after an ordinary meeting; not 'After a Difficult Interaction')
time window:     Any time in working hours. Not time-locked.
user state:      Call just ended. Head still in the room, replaying what was said; next task waiting.
workplace:       Right after a Teams/Zoom/Meet call or a conference-room meeting, before the next thing starts.
mechanism:       Attention residue (Leroy, 2009): unfinished thoughts from the last task degrade the next. Writing decisions, commitments and waiting-ons closes the loop; looking at a distant object gives the eyes a short rest from the screen.
before-state:    Carrying the leftover of the meeting into the next hour.
after-state:     Decided / owed / waiting-on written in three lines; leftover released.
grounding cue:   Look away from the screen at something far from you
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 100–140 words
actual words:    104
marked pauses:   6.00 s
est. duration:   script estimate 58 s at 120 wpm → calibrated 55 s mastered file
words to avoid:  deep breath, close your eyes, feet on the floor, shoulders, 'let it go' repeated, trauma, process your feelings
final action:    Write what was decided, what you agreed to do, and what you're waiting on.
tags:            time_blocks=midday|afternoon; intents=big_meeting; moods=scattered|drained; situations=conversation_ahead|too_much; needs=clear|let_go; explore_group=work
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, quick-understanding.*  (22 words, ~11 s)

The call just ended. [short pause] The screen is still there, but your head is still in the room, going over what was said.

### Normalise — *Warm.*  (18 words, ~9 s)

That's the leftover. Every meeting leaves some. [short pause] Let's sort it before it follows you into the next hour.

### Shift — *Slightly firmer; three clear questions.*  (20 words, ~13 s)

Three quick questions. [short pause] What was decided? [medium pause] What did I agree to do? [medium pause] What am I waiting on from someone else? [long pause] [long pause]

### Practical — *Steady; real gaps for writing and looking.*  (30 words, ~17 s)

Write each one in a line. If you can't answer one, that's your follow-up message. [long pause] Now look away from the screen, at something far from you, for a few seconds. [long pause]

### Forward — *Brighter; settled end.*  (14 words, ~7 s)

Whatever isn't on your list can stay in that room. [short pause] The meeting is closed.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] The call just ended. [short pause] The screen is still there, but your head is still in the room, going over what was said. [warmly] That's the leftover. Every meeting leaves some. [short pause] Let's sort it before it follows you into the next hour. [a little firmer] Three quick questions. [short pause] What was decided? [medium pause] What did I agree to do? [medium pause] What am I waiting on from someone else? [long pause] [long pause] [steady] Write each one in a line. If you can't answer one, that's your follow-up message. [long pause] Now look away from the screen, at something far from you, for a few seconds. [long pause] [brighter] Whatever isn't on your list can stay in that room. [short pause] The meeting is closed.
```

## QA notes
- Grounding cue: **Look away from the screen at something far from you**.
- Banned list checked: no 'close your eyes', 'deep breath', breath-count, imagery, mystical words, therapy claims, 'journey', '[banned wording]', '[banned wording]'.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
