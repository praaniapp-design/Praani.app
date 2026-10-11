# 11 · Before a Presentation

```spec
id:              before-a-presentation
type:            RESET
time window:     Anytime; chip 'Big meeting coming' (morning/midday priority).
user state:      Minutes before presenting to leadership, a client or a big room; racing heart, mentally re-running slides.
workplace:       Waiting to be let in, sitting in the conference room, or about to share screen on a call.
mechanism:       Arousal reappraisal (Brooks, 2014): re-labelling anxiety as readiness/excitement improves performance more than trying to calm down. Rehearsing only the opening reduces load; deliberately slow first line steadies delivery.
before-state:    Nervous, trying to suppress it, cramming the whole deck.
after-state:     Nerves reframed as energy, opening two sentences rehearsed, plan to slow the first line.
grounding cue:   Press fingertips of both hands together firmly, then release (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    122
marked pauses:   4.50 s
est. duration:   script estimate 66 s at 120 wpm → calibrated 62 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, calm down, relax, imagine the audience, feet on the floor, shoulders, 'you've got this'
final action:    Rehearse only your first two sentences; say the first line slower than feels natural.
tags:            time_locked=no; intents=big_meeting; moods=worried|doubting; situations=conversation_ahead; needs=confident|calm; explore_group=work; explore_rank=20; related=before-an-important-meeting|when-you-doubt-yourself
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, close, quietly confident in them.*  (21 words, ~11 s)

In a few minutes, you'll be presenting. [short pause] Your heart's going a little faster, and your mind keeps running through the slides.

### Normalise — *Warm, matter-of-fact.*  (20 words, ~10 s)

That racing feeling isn't a sign you're not ready. [short pause] It's your body getting ready. Most good presenters feel exactly this.

### Shift — *Slightly firmer; the reframe line clear.*  (15 words, ~8 s)

So don't fight it. [short pause] Tell yourself instead, I'm ready, and this is energy. Use it.

### Practical — *Steady; give the rehearsal real space.*  (47 words, ~27 s)

Press the fingertips of both hands together, firmly, for a few seconds. [long pause] Then let go. [medium pause] Now forget the full deck. Say just your first two sentences in your head, slowly. [long pause] [long pause] That's the only part you need to rehearse. Once you're past the opening, the rest usually follows.

### Forward — *Brighter, forward energy.*  (19 words, ~10 s)

When you start, say the first line a little slower than feels natural. [short pause] Then let the energy carry you.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> Minutes before presenting to leadership, a client or a big room; racing heart, mentally re-running slides. End on the final sentence settled, not rising.

```tts
[gently] In a few minutes, you'll be presenting. [short pause] Your heart's going a little faster, and your mind keeps running through the slides. [warmly] That racing feeling isn't a sign you're not ready. [short pause] It's your body getting ready. Most good presenters feel exactly this. [a little firmer] So don't fight it. [short pause] Tell yourself instead, I'm ready, and this is energy. Use it. [steady] Press the fingertips of both hands together, firmly, for a few seconds. [long pause] Then let go. [medium pause] Now forget the full deck. Say just your first two sentences in your head, slowly. [long pause] [long pause] That's the only part you need to rehearse. Once you're past the opening, the rest usually follows. [brighter] When you start, say the first line a little slower than feels natural. [short pause] Then let the energy carry you.
```

## QA notes
- Grounding cue: **Press fingertips of both hands together firmly, then release**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
