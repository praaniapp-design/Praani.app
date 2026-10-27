# 09 · Get the Afternoon Back

```spec
id:              get-the-afternoon-back
type:            HERO (afternoon slot, hero B / alternate to When the Day Feels Heavy)
time window:     Afternoon 14–17. Time-locked: yes (title names the afternoon).
user state:      Post-lunch dip; morning plan derailed by others' requests; guilt about how little got done.
workplace:       2–4 pm at the desk or WFH; half the to-do list untouched, energy low after lunch.
mechanism:       Goal re-scoping: replace the full, failed plan with two finishable items, which restores a sense of progress (the 'progress principle'). A brief stand-up interrupts the post-lunch low-arousal slump.
before-state:    Guilty, sluggish, staring at an unrealistic list.
after-state:     Two finishable tasks chosen, the rest moved to tomorrow on purpose, the first one started.
grounding cue:   Stand up for a moment, then sit back down (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    129
marked pauses:   4.00 s
est. duration:   script estimate 68 s at 120 wpm → calibrated 64 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, feet on the floor, shoulders, 'power through', hustle, 'crush it', lazy
final action:    Pick two things you can finish before logging off, move the rest to tomorrow, start the first.
tags:            time_blocks=afternoon; time_locked=yes; hero_b=yes; intents=drained; moods=drained|scattered|stuck; situations=low_energy|cant_focus; needs=get_going|clear; explore_group=work; explore_rank=19; related=when-the-day-feels-heavy|when-you-feel-drained
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, a little knowing, matches low afternoon energy.*  (26 words, ~13 s)

It's past lunch, and the plan you made this morning has gone sideways. [short pause] A few things got done. Most of the list is still sitting there.

### Normalise — *Warm, reassuring.*  (24 words, ~12 s)

That happens to almost everyone. [short pause] Mornings get eaten by other people's requests, and the afternoon dip makes it all feel heavier than it is.

### Shift — *Slightly firmer; land 'shrinking the plan'.*  (25 words, ~13 s)

But feeling bad about the morning won't bring it back. [short pause] You get the afternoon back by shrinking the plan to what can actually be finished.

### Practical — *Steady; real gap after 'stand up'.*  (38 words, ~22 s)

If you can, stand up for a moment. [long pause] [medium pause] Then sit back down. [medium pause] Look at what's left, and ask, which two things can I really finish before I log off? [long pause] Just two. Move everything else to tomorrow, on purpose.

### Forward — *Brighter, a little lift.*  (16 words, ~8 s)

Now start the first of the two. [short pause] Two finished things by evening is a good afternoon.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> Post-lunch dip; morning plan derailed by others' requests; guilt about how little got done. End on the final sentence settled, not rising.

```tts
[gently] It's past lunch, and the plan you made this morning has gone sideways. [short pause] A few things got done. Most of the list is still sitting there. [warmly] That happens to almost everyone. [short pause] Mornings get eaten by other people's requests, and the afternoon dip makes it all feel heavier than it is. [a little firmer] But feeling bad about the morning won't bring it back. [short pause] You get the afternoon back by shrinking the plan to what can actually be finished. [steady] If you can, stand up for a moment. [long pause] [medium pause] Then sit back down. [medium pause] Look at what's left, and ask, which two things can I really finish before I log off? [long pause] Just two. Move everything else to tomorrow, on purpose. [brighter] Now start the first of the two. [short pause] Two finished things by evening is a good afternoon.
```

## QA notes
- Grounding cue: **Stand up for a moment, then sit back down**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
