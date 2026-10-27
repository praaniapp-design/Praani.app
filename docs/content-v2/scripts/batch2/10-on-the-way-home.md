# 10 · On the Way Home

```spec
id:              on-the-way-home
type:            HERO (evening slot, hero B / alternate to End of the Day, Leave Work Where It Is)
time window:     Evening 17–21. Time-locked: yes.
user state:      Leaving work (commute, cab, metro, walk) or WFH closing the laptop; head still at work.
workplace:       Earbuds in on the commute, or moving from the 'office corner' to the rest of the home.
mechanism:       Psychological detachment via a transition ritual (boundary theory): a deliberate review (one thing that went okay, one thing parked) gives closure; sensory orientation to the current environment marks the role switch.
before-state:    Still mentally in the office, replaying the day.
after-state:     Day closed in two lines; attention on the present surroundings; role switched to home.
grounding cue:   Notice three sounds around you (commute- and walk-safe, eyes open) (unique across the 32 live/review tracks and batch 2)
target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 110–140 words
actual words:    123
marked pauses:   4.25 s
est. duration:   script estimate 66 s at 120 wpm → calibrated 62 s mastered file (batch-1 renders ran at 0.91× the estimate, + 2.1 s pads)
words to avoid:  deep breath, close your eyes (unsafe on commute), feet on the floor, shoulders, 'leave your worries behind', peaceful
final action:    Name one good thing, park one thing, then listen to three sounds around you.
tags:            time_blocks=evening; time_locked=yes; hero_b=yes; intents=cant_switch_off; moods=drained|worried|upset; situations=switch_off; needs=let_go|calm; explore_group=life; explore_rank=5; related=end-of-the-day-leave-work-where-it-is|after-a-difficult-interaction
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (same as batch 1; see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, companionable, like walking out together.*  (23 words, ~12 s)

You're on your way home. [short pause] Or you've just closed the laptop and walked into another room. And your head is still at work.

### Normalise — *Warm.*  (24 words, ~12 s)

That's normal. [short pause] Work doesn't stop when the last meeting does. It stops when your mind gets a clear signal that the day is done.

### Shift — *Slightly firmer, clear.*  (29 words, ~16 s)

So let's give it one. [short pause] Think of one thing that went okay today. Even a small one. [medium pause] Then one thing you're leaving for tomorrow. [short pause] Tell yourself, that one's parked.

### Practical — *Steady; leave real room for listening.*  (22 words, ~14 s)

Now listen for three sounds around you. A horn, a fan, someone talking, the train. [long pause] [long pause] Name each one quietly in your head. [medium pause]

### Forward — *Brighter and warm; settled end.*  (25 words, ~13 s)

Those sounds are where you are now. Not the office. [short pause] The rest of the evening belongs to you, and to whoever is waiting for you.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py` for batch 1):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

Track context to append in AI Studio (optional; the batch script doesn't use it):
> Leaving work (commute, cab, metro, walk) or WFH closing the laptop; head still at work. End on the final sentence settled, not rising.

```tts
[gently] You're on your way home. [short pause] Or you've just closed the laptop and walked into another room. And your head is still at work. [warmly] That's normal. [short pause] Work doesn't stop when the last meeting does. It stops when your mind gets a clear signal that the day is done. [a little firmer] So let's give it one. [short pause] Think of one thing that went okay today. Even a small one. [medium pause] Then one thing you're leaving for tomorrow. [short pause] Tell yourself, that one's parked. [steady] Now listen for three sounds around you. A horn, a fan, someone talking, the train. [long pause] [long pause] Name each one quietly in your head. [medium pause] [brighter] Those sounds are where you are now. Not the office. [short pause] The rest of the evening belongs to you, and to whoever is waiting for you.
```

## QA notes
- Grounding cue: **Notice three sounds around you (commute- and walk-safe, eyes open)**. No feet/floor, shoulders, breath, eyes-closed, or desk-palms cue.
- 'You don't need to / have to' used at most once. Ends on an action or settled statement, never a question.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
