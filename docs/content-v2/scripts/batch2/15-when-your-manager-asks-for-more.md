# 15 · When Your Manager Asks for More

```spec
id:              when-your-manager-asks-for-more
type:            RESET (second track for say_no)
time window:     Anytime; chip priority afternoon/evening.
user state:      Manager just added work to a full plate; hierarchy makes 'no' feel risky; default is a silent yes and working late.
workplace:       Ping or meeting ask from a reporting manager; Indian workplace power distance; already-committed deadlines.
mechanism:       Upward trade-off framing turns a refusal into a prioritisation question the manager owns; respects hierarchy while protecting capacity; specific options reduce the social cost of pushing back.
before-state:    Pressure to say yes; resentment; planning to stay late.
after-state:     Plate listed, trade-off question ready, said or sent.
grounding cue:   Sit up a little taller, back long (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    138
marked pauses:   3.00 s
est. duration:   script estimate 72 s at 120 wpm → calibrated 68 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, feet on the floor, boundaries, push back, toxic, 'stand up for yourself'
final action:    Send or say one trade-off question: which one should move?
tags:            time_locked=no; intents=say_no; moods=overwhelmed|worried; situations=say_no|too_much; needs=confident|clear; explore_group=work; explore_rank=23; related=saying-no-clearly|when-everyone-wants-it-now
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, sympathetic.*  (14 words, ~7 s)

Your manager has just added one more thing. [short pause] And your plate was already full.

### Normalise — *Warm, plain.*  (17 words, ~9 s)

Saying no to a manager feels very different. [short pause] Most people just say yes, and quietly work late.

### Shift — *Slightly firmer, confident.*  (31 words, ~16 s)

But it doesn't have to be yes or no. You can make it a question of priority. [short pause] Your manager sees the whole team's work. They may not see all of yours.

### Practical — *Steady; read example lines as natural speech.*  (58 words, ~31 s)

Sit up a little taller for a moment, so your back is long. [long pause] Now list what's already on your plate. [medium pause] Then say something like this. Happy to take this on. I have these two things due this week. Which one should move? [medium pause] Or, I can do this by Thursday if the report moves to Monday. Does that work?

### Forward — *Brighter, decisive.*  (18 words, ~9 s)

That isn't refusing. It's helping your manager decide. [short pause] Say it, or send it, before the day gets away.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> Manager just added work to a full plate; hierarchy makes 'no' feel risky; default is a silent yes and working late. End on the final sentence settled, not rising.

```tts
[gently] Your manager has just added one more thing. [short pause] And your plate was already full. [warmly] Saying no to a manager feels very different. [short pause] Most people just say yes, and quietly work late. [a little firmer] But it doesn't have to be yes or no. You can make it a question of priority. [short pause] Your manager sees the whole team's work. They may not see all of yours. [steady] Sit up a little taller for a moment, so your back is long. [long pause] Now list what's already on your plate. [medium pause] Then say something like this. Happy to take this on. I have these two things due this week. Which one should move? [medium pause] Or, I can do this by Thursday if the report moves to Monday. Does that work? [brighter] That isn't refusing. It's helping your manager decide. [short pause] Say it, or send it, before the day gets away.
```

## QA notes
- Grounding cue: **Sit up a little taller, back long**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
