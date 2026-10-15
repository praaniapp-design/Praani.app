# 19 · Joining in a Minute

```spec
id:              joining-in-a-minute
type:            RESET (workday moment: before an ordinary meeting; not the founder 'Before an Important Meeting')
time window:     Any time in working hours. Not time-locked.
user state:      Meeting starts in a minute. Still finishing something, or already dreading the first question.
workplace:       Teams/Zoom/Meet call about to start, at the desk or WFH; extra tabs and chat open.
mechanism:       Reduce task-switching load and set one intention: closing what is not needed and naming a single desired outcome lowers cognitive load at the start and makes it easier to speak early.
before-state:    Half-ready, split across what they just left and what is coming.
after-state:     Unneeded windows closed, one outcome named, ready to speak early.
grounding cue:   Turn your phone face down
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 100–140 words
actual words:    102
marked pauses:   4.50 s
est. duration:   script estimate 56 s at 120 wpm → calibrated 53 s mastered file
words to avoid:  deep breath, close your eyes, feet on the floor, shoulders, 'be present', mindful, nervous
final action:    Close what you don't need, name the one thing you want from the meeting, say it early.
tags:            time_blocks=morning|midday|afternoon; intents=big_meeting; moods=scattered|overwhelmed; situations=conversation_ahead; needs=clear|get_going; explore_group=work
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, quick, matches a minute on the clock.*  (19 words, ~10 s)

The meeting starts in a minute. [short pause] You're finishing one last thing, or you're already waiting for the first question.

### Normalise — *Warm, plain.*  (24 words, ~12 s)

That's a normal place to be. [short pause] Most of us walk in half ready, with a bit of the last task still in our heads.

### Shift — *Slightly firmer; lands 'two things'.*  (35 words, ~19 s)

You only need two things before you join. [short pause] First, close what you don't need. The extra tabs, the chat window. [long pause] Second, one question. What is the one thing I want from this meeting? [medium pause] Just one.

### Practical — *Steady, unhurried, real gap.*  (14 words, ~9 s)

Turn your phone face down. [long pause] Say your one thing to yourself, in plain words. [long pause]

### Forward — *Brighter, forward; settled end.*  (10 words, ~5 s)

When it's your turn, say it early. [short pause] You're ready enough.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] The meeting starts in a minute. [short pause] You're finishing one last thing, or you're already waiting for the first question. [warmly] That's a normal place to be. [short pause] Most of us walk in half ready, with a bit of the last task still in our heads. [a little firmer] You only need two things before you join. [short pause] First, close what you don't need. The extra tabs, the chat window. [long pause] Second, one question. What is the one thing I want from this meeting? [medium pause] Just one. [steady] Turn your phone face down. [long pause] Say your one thing to yourself, in plain words. [long pause] [brighter] When it's your turn, say it early. [short pause] You're ready enough.
```

## QA notes
- Grounding cue: **Turn your phone face down**.
- Banned list checked: no 'close your eyes', 'deep breath', breath-count, imagery, mystical words, therapy claims, 'journey', '[banned wording]', '[banned wording]'.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
