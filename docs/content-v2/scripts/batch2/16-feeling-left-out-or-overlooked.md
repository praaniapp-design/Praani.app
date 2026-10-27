# 16 · When You Feel Left Out or Overlooked

```spec
id:              feeling-left-out-or-overlooked
type:            RESET
time window:     Anytime.
user state:      Left off an invite or email, credit went to someone else, passed over for an opportunity; hurt, starting to build a story.
workplace:       Project credit in an all-hands, a meeting you weren't in, a stretch role given to a peer.
mechanism:       Separate fact from inference (cognitive reappraisal) before the story grows; one direct, non-accusing request plus one act of making work visible restores agency.
before-state:    Hurt, ruminating, assuming intent.
after-state:     Facts separated from guesses; one small visible step scheduled.
grounding cue:   Open your hands, palms up, for a moment (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    139
marked pauses:   2.50 s
est. duration:   script estimate 72 s at 120 wpm → calibrated 68 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, feet on the floor, unfair, politics, 'they don't value you', 'you are enough'
final action:    Ask one direct question or share one piece of work this week; put it in the calendar now.
tags:            time_locked=no; intents=self_doubt; moods=upset|doubting; situations=setback|criticised; needs=let_go|confident; explore_group=mind; explore_rank=11; related=when-you-doubt-yourself|after-a-setback
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, gentle.*  (24 words, ~12 s)

Your name wasn't on it. [short pause] Maybe you weren't in the meeting. Maybe someone else got the credit, or the opportunity went to someone else.

### Normalise — *Warm.*  (16 words, ~8 s)

Feeling hurt by that is natural. [short pause] Being seen at work matters, and wanting it isn't vanity.

### Shift — *Slightly firmer, clear.*  (32 words, ~16 s)

Before the story grows, separate what you know from what you're guessing. [short pause] What actually happened? And what are you adding to it? Often the reason is far more ordinary than it feels.

### Practical — *Steady.*  (48 words, ~26 s)

Open your hands and rest them, palms up, for a moment. [long pause] Now pick one small, direct step. Ask one question, without accusing. I'd like to be part of this next time. What would help? [medium pause] Or share one piece of your recent work with someone who should see it.

### Forward — *Brighter, steady close.*  (19 words, ~10 s)

You can't control who notices. You can control what's visible. [short pause] Choose one, and put it in your calendar now.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> Left off an invite or email, credit went to someone else, passed over for an opportunity; hurt, starting to build a story. End on the final sentence settled, not rising.

```tts
[gently] Your name wasn't on it. [short pause] Maybe you weren't in the meeting. Maybe someone else got the credit, or the opportunity went to someone else. [warmly] Feeling hurt by that is natural. [short pause] Being seen at work matters, and wanting it isn't vanity. [a little firmer] Before the story grows, separate what you know from what you're guessing. [short pause] What actually happened? And what are you adding to it? Often the reason is far more ordinary than it feels. [steady] Open your hands and rest them, palms up, for a moment. [long pause] Now pick one small, direct step. Ask one question, without accusing. I'd like to be part of this next time. What would help? [medium pause] Or share one piece of your recent work with someone who should see it. [brighter] You can't control who notices. You can control what's visible. [short pause] Choose one, and put it in your calendar now.
```

## QA notes
- Grounding cue: **Open your hands, palms up, for a moment**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
