# 17 · When Plans Change at the Last Minute

```spec
id:              when-plans-change-last-minute
type:            RESET
time window:     Anytime.
user state:      Deadline moved, scope changed, leadership changed direction; morning's work may be wasted; frustrated.
workplace:       Client escalation, re-prioritised sprint, deck format changed an hour before review.
mechanism:       Brief acceptance (name the frustration, allow it a moment) then structured re-planning in three questions: what still stands, what changed, what's first. Early flagging of unrealistic deadlines prevents last-minute crunch.
before-state:    Frustrated, stuck on what was lost.
after-state:     Three-line re-plan; first step known; deadline risk raised early.
grounding cue:   Roll your wrists slowly, once each way (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    122
marked pauses:   4.00 s
est. duration:   script estimate 65 s at 120 wpm → calibrated 61 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, feet on the floor, 'go with the flow', 'everything happens for a reason', agile
final action:    Write three lines (stands / changed / first) and start line three.
tags:            time_locked=no; intents=urgent; moods=upset|overwhelmed|scattered; situations=urgent|setback; needs=calm|clear; explore_group=work; explore_rank=24; related=when-everything-feels-urgent|get-the-afternoon-back
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, a little rueful.*  (24 words, ~12 s)

The plan just changed, again. [short pause] The client moved the deadline, or leadership changed direction, and the work you did this morning may not count.

### Normalise — *Warm, validating.*  (21 words, ~11 s)

Being frustrated about that is fair. [short pause] Changes like this cost real effort, and it's okay to feel it for a moment.

### Shift — *Slightly firmer.*  (17 words, ~9 s)

Give it that moment. [short pause] Then move from what's lost to what's next. Three questions will do it.

### Practical — *Steady; each question its own beat.*  (47 words, ~26 s)

Roll your wrists slowly, once each way. [long pause] Now ask. What still stands from the old plan? [medium pause] What has actually changed? [medium pause] And what's the first thing to do now? [long pause] Write the answers in three lines. If the new deadline isn't realistic, say so today, not the night before.

### Forward — *Brighter, practical.*  (13 words, ~7 s)

Plans change. Re-planning quickly is a skill people notice. [short pause] Start with line three.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> Deadline moved, scope changed, leadership changed direction; morning's work may be wasted; frustrated. End on the final sentence settled, not rising.

```tts
[gently] The plan just changed, again. [short pause] The client moved the deadline, or leadership changed direction, and the work you did this morning may not count. [warmly] Being frustrated about that is fair. [short pause] Changes like this cost real effort, and it's okay to feel it for a moment. [a little firmer] Give it that moment. [short pause] Then move from what's lost to what's next. Three questions will do it. [steady] Roll your wrists slowly, once each way. [long pause] Now ask. What still stands from the old plan? [medium pause] What has actually changed? [medium pause] And what's the first thing to do now? [long pause] Write the answers in three lines. If the new deadline isn't realistic, say so today, not the night before. [brighter] Plans change. Re-planning quickly is a skill people notice. [short pause] Start with line three.
```

## QA notes
- Grounding cue: **Roll your wrists slowly, once each way**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
