# 13 · When You Keep Going Back and Forth

```spec
id:              going-back-and-forth
type:            RESET (second track for decision)
time window:     Anytime.
user state:      Options already clear but keeps flip-flopping; mental loop, delaying.
workplace:       Choosing between two vendors, two job offers, whether to escalate, which project to take on.
mechanism:       Rumination breaks with a decision deadline; reversible-vs-irreversible framing lowers the stakes; satisficing on one key criterion replaces endless comparison.
before-state:    Looping between two reasonable options, tiring.
after-state:     Decision time set, one deciding criterion named, commitment to stop reopening.
grounding cue:   Turn your head slowly to one side, then the other (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    135
marked pauses:   3.50 s
est. duration:   script estimate 71 s at 120 wpm → calibrated 67 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, feet on the floor, 'trust your gut', 'follow your heart', universe
final action:    Set a decision time and write the one criterion that matters most.
tags:            time_locked=no; intents=decision; moods=stuck|worried; situations=decision; needs=clear|confident; explore_group=work; explore_rank=21; related=when-you-need-to-make-a-difficult-decision|when-everything-feels-urgent
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, slightly wry.*  (21 words, ~11 s)

You've decided, and undecided, more than once now. [short pause] Every time you settle on one option, the other one pulls you back.

### Normalise — *Warm, reassuring.*  (17 words, ~9 s)

That usually means both options are reasonable. [short pause] If one were clearly better, you'd have chosen it already.

### Shift — *Slightly firmer; land 'A deadline will.'*  (27 words, ~14 s)

So more thinking won't settle this. [short pause] A deadline will. And ask, can this be undone later? If it can, it deserves less worry than you're giving it.

### Practical — *Steady.*  (53 words, ~29 s)

Turn your head slowly to one side, then to the other. [long pause] Now set a time. I'll decide by four o'clock, with what I know now. [medium pause] Until then, write down the one thing that matters most to you in this choice. [long pause] When the time comes, pick the option that serves that one thing better.

### Forward — *Brighter, decisive.*  (17 words, ~9 s)

Then commit, and stop reopening it. [short pause] A good decision today usually beats a perfect one next week.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> Options already clear but keeps flip-flopping; mental loop, delaying. End on the final sentence settled, not rising.

```tts
[gently] You've decided, and undecided, more than once now. [short pause] Every time you settle on one option, the other one pulls you back. [warmly] That usually means both options are reasonable. [short pause] If one were clearly better, you'd have chosen it already. [a little firmer] So more thinking won't settle this. [short pause] A deadline will. And ask, can this be undone later? If it can, it deserves less worry than you're giving it. [steady] Turn your head slowly to one side, then to the other. [long pause] Now set a time. I'll decide by four o'clock, with what I know now. [medium pause] Until then, write down the one thing that matters most to you in this choice. [long pause] When the time comes, pick the option that serves that one thing better. [brighter] Then commit, and stop reopening it. [short pause] A good decision today usually beats a perfect one next week.
```

## QA notes
- Grounding cue: **Turn your head slowly to one side, then the other**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
