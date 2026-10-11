# 14 · When They Haven't Replied Yet

```spec
id:              when-they-havent-replied
type:            RESET (second track for waiting)
time window:     Anytime.
user state:      Sent an important message; 'seen' or blue ticks, no reply; mind filling the silence with worst-case stories.
workplace:       Message to a manager, client or HR on WhatsApp/Teams/mail; checking the chat repeatedly.
mechanism:       Ambiguity triggers negative interpretation bias; generating two ordinary alternative explanations defuses it; scheduling a specific follow-up turns open-ended waiting into a closed loop.
before-state:    Checking repeatedly, assuming the worst.
after-state:     Two neutral explanations, follow-up time in calendar, chat closed.
grounding cue:   Rub your palms together until they feel warm (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    131
marked pauses:   2.75 s
est. duration:   script estimate 68 s at 120 wpm → calibrated 64 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, feet on the floor, 'they're ignoring you', ghosted, 'let it go'
final action:    Put a follow-up time in the calendar, then close the chat.
tags:            time_locked=no; intents=waiting; moods=worried|doubting; situations=waiting|about_to_reply; needs=calm|let_go; explore_group=work; explore_rank=22; related=when-youre-waiting-for-an-answer|before-you-hit-send
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, understanding.*  (12 words, ~6 s)

You sent it. [short pause] It shows as seen. And nothing has come back.

### Normalise — *Warm, a little wry on the examples.*  (22 words, ~11 s)

Silence is hard to read, so the mind fills it in, usually with the worst version. They're annoyed. I said something wrong.

### Shift — *Slightly firmer.*  (42 words, ~22 s)

But silence is just missing information. [short pause] Think of two ordinary reasons they haven't replied. They're in back-to-back calls. They read it on the phone and meant to answer later. [medium pause] Both are at least as likely as the story you were telling yourself.

### Practical — *Steady.*  (39 words, ~21 s)

Rub your palms together for a few seconds, until they feel warm. [long pause] Now decide when you'll follow up, if you still haven't heard. Tomorrow at eleven, or end of day. Put it in your calendar. [medium pause] Then close the chat.

### Forward — *Brighter, light.*  (16 words, ~8 s)

The follow-up is set. [short pause] Until then, the waiting doesn't need you. Go back to what does.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> Sent an important message; 'seen' or blue ticks, no reply; mind filling the silence with worst-case stories. End on the final sentence settled, not rising.

```tts
[gently] You sent it. [short pause] It shows as seen. And nothing has come back. [warmly] Silence is hard to read, so the mind fills it in, usually with the worst version. They're annoyed. I said something wrong. [a little firmer] But silence is just missing information. [short pause] Think of two ordinary reasons they haven't replied. They're in back-to-back calls. They read it on the phone and meant to answer later. [medium pause] Both are at least as likely as the story you were telling yourself. [steady] Rub your palms together for a few seconds, until they feel warm. [long pause] Now decide when you'll follow up, if you still haven't heard. Tomorrow at eleven, or end of day. Put it in your calendar. [medium pause] Then close the chat. [brighter] The follow-up is set. [short pause] Until then, the waiting doesn't need you. Go back to what does.
```

## QA notes
- Grounding cue: **Rub your palms together until they feel warm**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
