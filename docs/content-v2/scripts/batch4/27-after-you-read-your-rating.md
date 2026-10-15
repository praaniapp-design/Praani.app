# 27 · After You Read Your Rating

```spec
id:              after-you-read-your-rating
type:            RESET (appraisal week)
series:          Appraisal and deadline pack
time window:     Any time in working hours. Not time-locked.
user state:      Just saw the rating or the written feedback; stung, relieved or confused.
workplace:       Desk or phone, email or portal open.
mechanism:       Emotional labelling and a delay before responding lowers reactivity. Separating the rating (a fact) from the story about it keeps the next conversation useful.
before-state:    Reacting to a number and rehearsing replies.
after-state:     The rating written as one plain fact, reaction paused until later.
grounding cue:   Write the rating as one plain sentence, facts only
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    101
marked pauses:   2.50 s
est. duration:   script estimate 53 s at 120 wpm → calibrated 50 s mastered file
words to avoid:  deep breath, close your eyes, 'don't take it personally', 'it's only a number', toxic positivity, shoulders
final action:    Write the rating as one plain sentence, then wait until tomorrow before replying.
tags:            time_locked=no; intents=criticised; moods=upset|doubting|drained; situations=criticised|setback; needs=calm|let_go; explore_group=work; explore_rank=21; related=after-a-tough-appraisal|when-you-feel-criticised
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, steady.*  (18 words, ~9 s)

You've just seen your rating. [short pause] Whatever it says, it landed somewhere in your body, and that makes sense.

### Normalise — *Warm.*  (18 words, ~9 s)

Relief, disappointment, confusion, or all three at once. Any of those is a normal response to being measured.

### Shift — *Slightly firmer.*  (24 words, ~12 s)

The rating is one piece of information. The story you build on top of it is where the damage happens. [short pause] Let's keep them apart.

### Practical — *Steady; real gap for writing.*  (26 words, ~15 s)

Write the rating as one plain sentence. Only the facts. [long pause] [long pause] Now look at it. That's all it is for now. You don't need to reply today.

### Forward — *Brighter, settled end.*  (15 words, ~8 s)

When you're ready, ask for a conversation, not a change. That can wait until tomorrow.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] You've just seen your rating. [short pause] Whatever it says, it landed somewhere in your body, and that makes sense. [warmly] Relief, disappointment, confusion, or all three at once. Any of those is a normal response to being measured. [a little firmer] The rating is one piece of information. The story you build on top of it is where the damage happens. [short pause] Let's keep them apart. [steady] Write the rating as one plain sentence. Only the facts. [long pause] [long pause] Now look at it. That's all it is for now. You don't need to reply today. [brighter] When you're ready, ask for a conversation, not a change. That can wait until tomorrow.
```

## QA notes
- Grounding cue: **Write the rating as one plain sentence, facts only**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
