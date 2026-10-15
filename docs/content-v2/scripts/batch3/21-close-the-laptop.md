# 21 · Close the Laptop

```spec
id:              close-the-laptop
type:            RESET (workday moment: shutdown ritual at the end of the workday, mainly WFH / hybrid)
time window:     Evening 17–21 and night. Not time-locked.
user state:      End of the workday. Tabs closed on the screen, still open in the head.
workplace:       WFH or hybrid desk at day's end, laptop still open; work leaks into the evening.
mechanism:       Planned shutdown ritual: writing down the first task for tomorrow and a deliberate end cue reduces unfinished-goal intrusions in the evening (Masicampo and Baumeister, 2011: making a concrete plan for an unfinished goal frees attention from it).
before-state:    Open loops running in the background, laptop still within reach.
after-state:     Tomorrow's first task written, laptop closed, day ended on purpose.
grounding cue:   Close the laptop lid (or put it out of reach)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 100–140 words
actual words:    104
marked pauses:   4.00 s
est. duration:   script estimate 56 s at 120 wpm → calibrated 53 s mastered file
words to avoid:  deep breath, close your eyes, feet on the floor, shoulders, peaceful, 'leave your worries behind'
final action:    Write tomorrow's first task, close the extra tabs, close the laptop, say that's it for today.
tags:            time_blocks=evening|night; intents=cant_switch_off; moods=drained|worried; situations=switch_off; needs=let_go|calm; explore_group=life
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, quiet, end of day.*  (21 words, ~11 s)

It's the end of your workday. [short pause] The tabs on your screen can close. The one in your head says, not finished.

### Normalise — *Warm.*  (20 words, ~10 s)

There's always something left. A workday doesn't end when the work is done. It ends when you decide it does.

### Shift — *Slightly firmer; lands 'one thing'.*  (31 words, ~18 s)

So let's decide. [short pause] Look at what's unfinished, and pick the first thing you'll do tomorrow. Write it down. Just that one. [long pause] [long pause] Now the rest can wait there, written down, not carried.

### Practical — *Steady; leave a real gap for the physical action.*  (16 words, ~9 s)

Close the extra tabs. [short pause] Then close the laptop, or put it away from where you sit. [long pause]

### Forward — *Brighter and warm; settled end.*  (16 words, ~8 s)

Say it quietly to yourself. That's it for today. [short pause] The rest of the evening is yours.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] It's the end of your workday. [short pause] The tabs on your screen can close. The one in your head says, not finished. [warmly] There's always something left. A workday doesn't end when the work is done. It ends when you decide it does. [a little firmer] So let's decide. [short pause] Look at what's unfinished, and pick the first thing you'll do tomorrow. Write it down. Just that one. [long pause] [long pause] Now the rest can wait there, written down, not carried. [steady] Close the extra tabs. [short pause] Then close the laptop, or put it away from where you sit. [long pause] [brighter] Say it quietly to yourself. That's it for today. [short pause] The rest of the evening is yours.
```

## QA notes
- Grounding cue: **Close the laptop lid (or put it out of reach)**.
- Banned list checked: no 'close your eyes', 'deep breath', breath-count, imagery, mystical words, therapy claims, 'journey', '[banned wording]', '[banned wording]'.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
