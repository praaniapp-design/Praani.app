# 18 · Before Your One-on-One

```spec
id:              before-your-one-on-one
type:            RESET
time window:     Anytime; chip 'Hard conversation ahead' / 'Big meeting coming'.
user state:      1:1 with manager coming up; unsure what to say, slightly anxious about feedback; tends to give status and wait.
workplace:       Weekly/fortnightly 1:1 on Teams or in a cabin.
mechanism:       Agenda ownership: preparing one update, one ask and one question shifts the employee from passive to active participant and makes the ask explicit (reduces avoidance).
before-state:    Vague, passive, slightly anxious.
after-state:     Three-line agenda written; ask positioned so it isn't lost.
grounding cue:   Notice your forehead; if it's frowning, let it smooth out (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    124
marked pauses:   4.00 s
est. duration:   script estimate 66 s at 120 wpm → calibrated 62 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, feet on the floor, 'manage up' jargon, 'impress', 'you deserve'
final action:    Write three lines (update, ask, question) and take them in.
tags:            time_locked=no; intents=hard_conversation; moods=worried|doubting; situations=conversation_ahead; needs=confident|clear; explore_group=work; explore_rank=25; related=before-an-important-meeting|before-a-difficult-conversation
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, friendly.*  (21 words, ~11 s)

Your one-on-one is coming up. [short pause] Maybe you're not sure what to say, or you're a little worried about what you'll hear.

### Normalise — *Warm.*  (19 words, ~10 s)

A lot of people treat a one-on-one as their manager's meeting. [short pause] They give updates, and wait to be asked.

### Shift — *Slightly firmer.*  (20 words, ~10 s)

But this time is yours too. [short pause] The people who get the most from it walk in with their own agenda.

### Practical — *Steady; a beat per line.*  (51 words, ~28 s)

Notice your forehead. If it's tight or frowning, let it smooth out. [long pause] Now write three short lines. One update you want them to know. [medium pause] One thing you need from them. [medium pause] And one question about what's coming. [long pause] Lead with the update, then the ask, so it doesn't get lost at the end.

### Forward — *Brighter.*  (13 words, ~7 s)

Three lines. That's your half of the meeting. [short pause] Take them in with you.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> 1:1 with manager coming up; unsure what to say, slightly anxious about feedback; tends to give status and wait. End on the final sentence settled, not rising.

```tts
[gently] Your one-on-one is coming up. [short pause] Maybe you're not sure what to say, or you're a little worried about what you'll hear. [warmly] A lot of people treat a one-on-one as their manager's meeting. [short pause] They give updates, and wait to be asked. [a little firmer] But this time is yours too. [short pause] The people who get the most from it walk in with their own agenda. [steady] Notice your forehead. If it's tight or frowning, let it smooth out. [long pause] Now write three short lines. One update you want them to know. [medium pause] One thing you need from them. [medium pause] And one question about what's coming. [long pause] Lead with the update, then the ask, so it doesn't get lost at the end. [brighter] Three lines. That's your half of the meeting. [short pause] Take them in with you.
```

## QA notes
- Grounding cue: **Notice your forehead; if it's frowning, let it smooth out**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
