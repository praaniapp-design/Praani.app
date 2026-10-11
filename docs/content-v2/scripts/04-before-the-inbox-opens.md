# 04 · Before the Inbox Opens

```spec
id:              before-the-inbox-opens
type:            HERO (morning slot, hero B / alternate to Start Your Day With Clarity)
time window:     Morning 5–11. Time-locked: no (title is a moment, not a clock time) — but tag morning only.
user state:      Starting the workday; about to open mail/Teams; day not yet hijacked.
workplace:       Laptop opening at home or office, often with chai/coffee; inbox and chats already full.
mechanism:       Proactive vs reactive start: choosing one priority and a time slot before input arrives (implementation intention, 'if-when' planning) protects it from being displaced by others' requests.
before-state:    About to be pulled into responding; no chosen priority.
after-state:     One important task named with a time slot; inbox opened deliberately.
grounding cue:   Both hands around a cup (or palms on the desk) — notice warmth/temperature
target:          60–75 s spoken (hard max 90 s incl. 0.6 s pre + 1.5 s post roll); 100–150 words
actual words:    136
marked pauses:   3.50 s
est. duration:   72 s at 120 wpm (range 69–74 s at 125–115 wpm) + 2.1 s mastering pad = ~74 s file
words to avoid:  close your eyes, deep breath, gratitude, intention-setting, manifest, 'best day ever', feet on the floor
final action:    Name today's one thing, give it a time slot, then open the inbox.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, early-morning, not sleepy.*  (24 words, ~12 s)

Your laptop is open, or about to be. [short pause] And the moment you check your mail, your day starts filling up with other people's priorities.

### Normalise — *Warm, slight smile.*  (21 words, ~11 s)

That's fine. Most of work is responding. [short pause] But if you decide nothing before you open it, the inbox decides for you.

### Shift — *Slightly firmer, clear.*  (32 words, ~17 s)

So take this minute first. [short pause] If you have tea or coffee, hold it with both hands. If not, rest your palms on the desk. Notice the warmth, or the cool of it. [long pause]

### Practical — *Steady; give the question space.*  (38 words, ~20 s)

Now ask yourself. If I finish only one thing today that really matters, what is it? [long pause] Not the easiest one. The one that matters. [medium pause] Then give it a time. Before lunch. Or from ten to eleven. Something definite.

### Forward — *Brighter, ready.*  (21 words, ~11 s)

Now open your inbox. Answer what's genuinely urgent. The rest can wait its turn. [short pause] You've already decided what today is for.

## Paste-ready TTS text (AI Studio → Generate speech → single speaker)

Style prompt: use the **Base style prompt** from VOICE-SPEC.md §3 verbatim, then append this track line:

> Track context: Starting the workday; about to open mail/Teams; day not yet hijacked. Speak to them as a capable colleague who gets it. End on the final sentence settled, not rising.

```tts
[gently] Your laptop is open, or about to be. [short pause] And the moment you check your mail, your day starts filling up with other people's priorities. [warmly] That's fine. Most of work is responding. [short pause] But if you decide nothing before you open it, the inbox decides for you. [a little firmer] So take this minute first. [short pause] If you have tea or coffee, hold it with both hands. If not, rest your palms on the desk. Notice the warmth, or the cool of it. [long pause] [steady] Now ask yourself. If I finish only one thing today that really matters, what is it? [long pause] Not the easiest one. The one that matters. [medium pause] Then give it a time. Before lunch. Or from ten to eleven. Something definite. [brighter] Now open your inbox. Answer what's genuinely urgent. The rest can wait its turn. [short pause] You've already decided what today is for.
```

## QA notes
- Grounding cues: **Both hands around a cup (or palms on the desk) — notice warmth/temperature**. No batch-1 script shares the same primary cue; none uses feet/floor.
- Banned list checked: no 'close your eyes', 'deep breath', 'feet on the floor', imagery, mystical language, therapy claims.
- If the voice speaks a bracket tag aloud, delete the soft style tags ([gently] etc.) and keep only [short/medium/long pause].
