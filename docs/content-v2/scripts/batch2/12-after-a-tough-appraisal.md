# 12 · After a Tough Appraisal

```spec
id:              after-a-tough-appraisal
type:            RESET (After a Bad Review or Appraisal)
time window:     Anytime; seasonal push in appraisal cycles (Mar–May, Sep–Nov).
user state:      Just got a rating or review below expectations; hurt, angry or embarrassed; tempted to react.
workplace:       After the appraisal meeting or HR portal release; WhatsApp-ing friends, drafting a reply, browsing job sites.
mechanism:       Separate the rating from self-worth (a rating is one cycle seen from one angle); a 24-hour no-big-decisions rule prevents impulsive reactions; converting feedback into two specific questions restores agency.
before-state:    Stung, catastrophising, urge to react (reply, resign).
after-state:     24-hour rule set; two concrete questions for the manager; reaction delayed.
grounding cue:   A slow sip of water, notice how cool it is (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    127
marked pauses:   2.50 s
est. duration:   script estimate 66 s at 120 wpm → calibrated 62 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, feet on the floor, 'everything happens for a reason', 'prove them wrong', unfair, quit
final action:    Set the 24-hour rule and write two questions for your manager.
tags:            time_locked=no; intents=criticised; moods=upset|doubting|drained; situations=criticised|setback; needs=let_go|clear; explore_group=mind; explore_rank=10; related=when-you-feel-criticised|after-a-setback
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Softest, careful, no rush.*  (19 words, ~10 s)

The rating, or the feedback, wasn't what you expected. [short pause] And it's hard to think about anything else right now.

### Normalise — *Warm, steady.*  (19 words, ~10 s)

Feeling hurt, or angry, or embarrassed is a normal reaction to this. [short pause] It means you care about your work.

### Shift — *Slightly firmer, clear and kind.*  (27 words, ~14 s)

But a rating describes one cycle, seen from one angle. It isn't a verdict on you. [short pause] And today is the worst day to decide anything about it.

### Practical — *Steady, plain.*  (54 words, ~28 s)

If you have water nearby, take a slow sip. Notice how cool it is. [long pause] Now make one rule for the next twenty-four hours. No resignation mails, no angry replies, no big decisions. [medium pause] Then write two questions for your manager. What exactly would have made this rating better? And what should I focus on first?

### Forward — *Brighter, settled.*  (8 words, ~4 s)

Questions first, decisions later. [short pause] For today, that's enough.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> Just got a rating or review below expectations; hurt, angry or embarrassed; tempted to react. End on the final sentence settled, not rising.

```tts
[gently] The rating, or the feedback, wasn't what you expected. [short pause] And it's hard to think about anything else right now. [warmly] Feeling hurt, or angry, or embarrassed is a normal reaction to this. [short pause] It means you care about your work. [a little firmer] But a rating describes one cycle, seen from one angle. It isn't a verdict on you. [short pause] And today is the worst day to decide anything about it. [steady] If you have water nearby, take a slow sip. Notice how cool it is. [long pause] Now make one rule for the next twenty-four hours. No resignation mails, no angry replies, no big decisions. [medium pause] Then write two questions for your manager. What exactly would have made this rating better? And what should I focus on first? [brighter] Questions first, decisions later. [short pause] For today, that's enough.
```

## QA notes
- Grounding cue: **A slow sip of water, notice how cool it is**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
