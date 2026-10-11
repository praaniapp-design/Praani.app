# 05 · Before Sleep, Park Tomorrow

```spec
id:              before-sleep-park-tomorrow
type:            HERO (night slot, hero B / alternate to The Day Is Over)
time window:     Night 21–5. Time-locked: yes (title names bedtime).
user state:      In bed or about to be; mind running through tomorrow's tasks; fear of forgetting.
workplace:       Late evening at home, phone in hand, tomorrow's meetings/emails looping.
mechanism:       Cognitive offloading: writing a specific to-do list for tomorrow before bed reduces pre-sleep rumination and time to fall asleep (Scullin et al., 2018). Reframe: the mind repeats tasks to avoid forgetting; once stored externally, it can stop.
before-state:    Tomorrow looping, 'don't forget' anxiety.
after-state:     Tasks parked on a list; phone away; permission to stop thinking.
grounding cue:   Heavy hands wherever they rest · loose jaw
target:          60–75 s spoken (hard max 90 s incl. 0.6 s pre + 1.5 s post roll); 100–150 words
actual words:    134
marked pauses:   5.00 s
est. duration:   72 s at 120 wpm (range 69–75 s at 125–115 wpm) + 2.1 s mastering pad = ~74 s file
words to avoid:  close your eyes, deep breath, drift off, sleep well, peaceful, let go of everything, feet on the floor
final action:    Write tomorrow's items in a note, phone face down out of reach.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Softest of the set, low and slow, but awake and warm.*  (17 words, ~9 s)

It's late, and your mind has quietly started on tomorrow. [short pause] The meeting. The thing you might forget.

### Normalise — *Warm, reassuring.*  (26 words, ~13 s)

Your mind isn't being difficult. [short pause] It's trying to make sure nothing slips. And it will keep reminding you until it knows the list is safe somewhere.

### Shift — *Slightly firmer, but quiet.*  (31 words, ~18 s)

So let's make it safe. [short pause] Open a note on your phone, or take a piece of paper. Write down what's on your mind for tomorrow. A few words each. No order. [long pause] [long pause]

### Practical — *Steady, slower.*  (39 words, ~22 s)

Good. It's parked now. It will be there in the morning, exactly where you left it. [medium pause] Put the phone face down, a little out of reach. [medium pause] Let your hands rest heavy wherever they are. Let your jaw go loose. [long pause]

### Forward — *Gentle warmth (night 'brighter' = warmer, not louder).*  (21 words, ~11 s)

If a work thought comes back, you can tell it, it's on the list. [short pause] Tomorrow has it now. Tonight is yours.

## Paste-ready TTS text (AI Studio → Generate speech → single speaker)

Style prompt: use the **Base style prompt** from VOICE-SPEC.md §3 verbatim, then append this track line:

> Track context: In bed or about to be; mind running through tomorrow's tasks; fear of forgetting. Speak to them as a capable colleague who gets it. End on the final sentence settled, not rising.

```tts
[gently] It's late, and your mind has quietly started on tomorrow. [short pause] The meeting. The thing you might forget. [warmly] Your mind isn't being difficult. [short pause] It's trying to make sure nothing slips. And it will keep reminding you until it knows the list is safe somewhere. [a little firmer] So let's make it safe. [short pause] Open a note on your phone, or take a piece of paper. Write down what's on your mind for tomorrow. A few words each. No order. [long pause] [long pause] [steady] Good. It's parked now. It will be there in the morning, exactly where you left it. [medium pause] Put the phone face down, a little out of reach. [medium pause] Let your hands rest heavy wherever they are. Let your jaw go loose. [long pause] [brighter] If a work thought comes back, you can tell it, it's on the list. [short pause] Tomorrow has it now. Tonight is yours.
```

## QA notes
- Grounding cues: **Heavy hands wherever they rest · loose jaw**. No batch-1 script shares the same primary cue; none uses feet/floor.
- Banned list checked: no 'close your eyes', 'deep breath', 'feet on the floor', imagery, mystical language, therapy claims.
- If the voice speaks a bracket tag aloud, delete the soft style tags ([gently] etc.) and keep only [short/medium/long pause].
