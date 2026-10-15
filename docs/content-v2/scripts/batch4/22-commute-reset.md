# 22 · Commute Reset

```spec
id:              commute-reset
type:            RESET (commute; eyes-open friendly). Brief asked for ~2 min; capped at the 90 s lock, so it is one reset, not a longer track.
time window:     Any working day, midday to evening. Not time-locked.
user state:      On a bus, train, cab or walk; the body is travelling but the head is still at work.
workplace:       Earbuds in, eyes open, possibly standing. Driver safety line is spoken in the script.
mechanism:       Boundary theory and psychological detachment: a short transition ritual between roles (name one thing that went okay, park one thing) gives closure. Orienting to the surroundings marks the switch.
before-state:    Replaying the last meeting or planning the next.
after-state:     Day closed in two lines, attention on the present, role switched.
grounding cue:   Name the first three colours you see outside
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    139
marked pauses:   3.50 s
est. duration:   script estimate 73 s at 120 wpm → calibrated 69 s mastered file
words to avoid:  close your eyes, deep breath, feet on the floor, shoulders, relax your body, peaceful, anything that needs closed eyes
final action:    Name one thing that went okay, park one thing for tomorrow, then notice what is outside.
tags:            time_blocks=midday|afternoon|evening; time_locked=no; intents=cant_switch_off; moods=drained|scattered|worried; situations=switch_off|low_energy; needs=calm|let_go; explore_group=life; explore_rank=9; related=on-the-way-home|end-of-the-day-leave-work-where-it-is
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, companionable.*  (25 words, ~13 s)

You're on the move. A bus, a train, a cab, or a walk. [short pause] Your body is travelling, but your head is still at the desk.

### Normalise — *Warm. Include the driver line once, plainly.*  (30 words, ~15 s)

This is the one gap in your day, and most of us spend it replaying the last meeting. [short pause] If you're driving, keep your eyes on the road and just listen.

### Shift — *Slightly firmer.*  (26 words, ~13 s)

You can use this gap on purpose. It is the space between work you and home you, and you can make that switch before you arrive.

### Practical — *Steady; real gaps for thinking.*  (33 words, ~20 s)

Look outside, and name the first three colours you see. [long pause] Now think of one thing from today that went okay. [long pause] And one thing that can wait until tomorrow. [long pause] Leave that one right there.

### Forward — *Brighter, settled end.*  (25 words, ~12 s)

Keep looking out for a little while. Whoever is waiting at home deserves the person who is arriving, not the one who left the office.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] You're on the move. A bus, a train, a cab, or a walk. [short pause] Your body is travelling, but your head is still at the desk. [warmly] This is the one gap in your day, and most of us spend it replaying the last meeting. [short pause] If you're driving, keep your eyes on the road and just listen. [a little firmer] You can use this gap on purpose. It is the space between work you and home you, and you can make that switch before you arrive. [steady] Look outside, and name the first three colours you see. [long pause] Now think of one thing from today that went okay. [long pause] And one thing that can wait until tomorrow. [long pause] Leave that one right there. [brighter] Keep looking out for a little while. Whoever is waiting at home deserves the person who is arriving, not the one who left the office.
```

## QA notes
- Grounding cue: **Name the first three colours you see outside**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
