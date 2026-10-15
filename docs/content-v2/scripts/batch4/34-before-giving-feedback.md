# 34 · Before Giving Feedback

```spec
id:              before-giving-feedback
type:            RESET (manager moment)
series:          Manager and team moments
time window:     Any time in working hours. Not time-locked.
user state:      About to give someone difficult feedback; dreading their reaction.
workplace:       Minutes before a one-to-one or call.
mechanism:       Specific, behaviour-focused feedback with a clear intent is easier to give and to hear. A two-line plan (what I saw, what I need) reduces rambling under nerves.
before-state:    Rehearsing worst-case reactions, about to soften it into nothing.
after-state:     Two clear lines ready: what I saw, what I need.
grounding cue:   Say your first sentence once, quietly, out loud
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    88
marked pauses:   3.50 s
est. duration:   script estimate 48 s at 120 wpm → calibrated 45 s mastered file
words to avoid:  close your eyes, deep breath, 'feedback sandwich', blame, personality labels, shoulders
final action:    Write two lines: what you saw, and what you need.
tags:            time_locked=no; intents=hard_conversation; moods=worried|doubting; situations=conversation_ahead; needs=confident|clear; explore_group=work; explore_rank=24; related=before-a-difficult-conversation|before-your-one-on-one
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, knowing.*  (13 words, ~7 s)

You're about to give someone difficult feedback. [short pause] You're already imagining how they'll react.

### Normalise — *Warm.*  (19 words, ~10 s)

Most managers find this the hardest part of the job. Caring about the person makes it harder, not easier.

### Shift — *Slightly firmer.*  (23 words, ~12 s)

Good feedback is about one thing they did, not who they are. [short pause] And it has one purpose, to help them do it differently.

### Practical — *Steady; real gaps.*  (24 words, ~15 s)

Write two lines. First, what you saw, a fact. Then what you need next time. [long pause] [long pause] Now say your first sentence once, quietly, out loud. [long pause]

### Forward — *Brighter, settled end.*  (9 words, ~4 s)

That's all you need. Say it plainly, then listen.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] You're about to give someone difficult feedback. [short pause] You're already imagining how they'll react. [warmly] Most managers find this the hardest part of the job. Caring about the person makes it harder, not easier. [a little firmer] Good feedback is about one thing they did, not who they are. [short pause] And it has one purpose, to help them do it differently. [steady] Write two lines. First, what you saw, a fact. Then what you need next time. [long pause] [long pause] Now say your first sentence once, quietly, out loud. [long pause] [brighter] That's all you need. Say it plainly, then listen.
```

## QA notes
- Grounding cue: **Say your first sentence once, quietly, out loud**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
