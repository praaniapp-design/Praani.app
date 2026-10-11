# 20 · When You Compare Yourself

```spec
id:              when-you-compare-yourself
type:            RESET
time window:     Anytime.
user state:      Just saw a peer's promotion, award or LinkedIn post; own progress suddenly feels small.
workplace:       Promotion mail to the team, LinkedIn scroll, batch-mates' WhatsApp group.
mechanism:       Upward social comparison pits your whole story against someone's highlight; switching to temporal self-comparison (you vs. you a year ago) supports motivation without envy; naming one next step converts comparison into direction.
before-state:    Deflated, envious, 'I'm behind'.
after-state:     One real gain from the past year named; one year-ahead goal written.
grounding cue:   Stretch arms out in front, fingers laced, push gently away (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    130
marked pauses:   3.50 s
est. duration:   script estimate 68 s at 120 wpm → calibrated 64 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, feet on the floor, 'you are enough', 'everyone's journey is different', jealous
final action:    Write one thing you can do now that you couldn't a year ago, and one you want to say a year from now.
tags:            time_locked=no; intents=self_doubt; moods=doubting|upset; situations=setback; needs=confident|let_go; explore_group=mind; explore_rank=12; related=when-you-doubt-yourself|feeling-left-out-or-overlooked
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, understanding.*  (15 words, ~8 s)

Someone else's promotion, or post, just landed. [short pause] And now your own progress suddenly feels small.

### Normalise — *Warm, slight smile.*  (15 words, ~8 s)

Comparing is human. [short pause] Everyone does it, especially with people who started around the same time.

### Shift — *Slightly firmer, clear.*  (26 words, ~13 s)

But you're comparing your full story, the doubts and the slow weeks, with their best moment. [short pause] A fairer comparison is you, against you a year ago.

### Practical — *Steady.*  (54 words, ~30 s)

Stretch your arms out in front of you, fingers laced, and push gently away. [long pause] Let go. [medium pause] Now think. What can you do now that you couldn't a year ago? A skill, a responsibility, something you'd handle better. [long pause] Pick one. Then pick one thing you'd like to be able to say a year from now.

### Forward — *Brighter.*  (20 words, ~10 s)

That's your scoreboard. [short pause] Their news is good news for them. Your next step is still yours. Write it down today.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> Just saw a peer's promotion, award or LinkedIn post; own progress suddenly feels small. End on the final sentence settled, not rising.

```tts
[gently] Someone else's promotion, or post, just landed. [short pause] And now your own progress suddenly feels small. [warmly] Comparing is human. [short pause] Everyone does it, especially with people who started around the same time. [a little firmer] But you're comparing your full story, the doubts and the slow weeks, with their best moment. [short pause] A fairer comparison is you, against you a year ago. [steady] Stretch your arms out in front of you, fingers laced, and push gently away. [long pause] Let go. [medium pause] Now think. What can you do now that you couldn't a year ago? A skill, a responsibility, something you'd handle better. [long pause] Pick one. Then pick one thing you'd like to be able to say a year from now. [brighter] That's your scoreboard. [short pause] Their news is good news for them. Your next step is still yours. Write it down today.
```

## QA notes
- Grounding cue: **Stretch arms out in front, fingers laced, push gently away**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
