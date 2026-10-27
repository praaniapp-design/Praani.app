# 07 · When Your Head Has Too Many Tabs Open

```spec
id:              too-many-tabs-open
type:            RESET (second track for cant_focus)
time window:     Anytime; chip priority morning/afternoon.
user state:      Trying to do one task; head flooded with unrelated open items (calls to make, forms, replies).
workplace:       Desk work interrupted by mental to-dos; 20 browser tabs; HR form, vendor call, reply to a colleague.
mechanism:       Zeigarnik effect / open loops: unfinished goals intrude on attention; making a concrete plan for them (writing them down) reduces intrusions (Masicampo & Baumeister, 2011).
before-state:    Attention ping-ponging between open loops.
after-state:     Loops captured on paper; one task, one screen, a 25-minute block.
grounding cue:   Both hands flat on the desk, feel the surface
target:          60–75 s spoken (hard max 90 s incl. 0.6 s pre + 1.5 s post roll); 100–150 words
actual words:    136
marked pauses:   4.25 s
est. duration:   72 s at 120 wpm (range 70–75 s at 125–115 wpm) + 2.1 s mastering pad = ~74 s file
words to avoid:  deep breath, feet on the floor, 'be mindful', 'declutter your mind', focus harder
final action:    Write three open items, close unrelated tabs, 25 minutes on one task.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, a little wry.*  (31 words, ~16 s)

You're trying to work on one thing, and your head is running ten others. [short pause] The call you need to make. The form you haven't filled. The message you meant to answer.

### Normalise — *Warm, reassuring.*  (26 words, ~13 s)

It's not that you can't focus. [short pause] Unfinished things keep tapping you on the shoulder so you won't forget them. The tapping eases once they're written down.

### Shift — *Slightly firmer.*  (38 words, ~22 s)

Put both hands flat on the desk for a second. Feel the surface under your palms. [long pause] Now write the first three open things that come to mind. A few words each. [long pause] [long pause] You can add the rest after this.

### Practical — *Steady.*  (31 words, ~16 s)

Look at the list. Nothing on it is lost now. [medium pause] Pick the one you were meant to be doing. Then close every tab that isn't that one. On the screen too.

### Forward — *Brighter, focused.*  (10 words, ~5 s)

Twenty-five minutes. One thing. [short pause] The list will wait for you.

## Paste-ready TTS text (AI Studio → Generate speech → single speaker)

Style prompt: use the **Base style prompt** from VOICE-SPEC.md §3 verbatim, then append this track line:

> Track context: Trying to do one task; head flooded with unrelated open items (calls to make, forms, replies). Speak to them as a capable colleague who gets it. End on the final sentence settled, not rising.

```tts
[gently] You're trying to work on one thing, and your head is running ten others. [short pause] The call you need to make. The form you haven't filled. The message you meant to answer. [warmly] It's not that you can't focus. [short pause] Unfinished things keep tapping you on the shoulder so you won't forget them. The tapping eases once they're written down. [a little firmer] Put both hands flat on the desk for a second. Feel the surface under your palms. [long pause] Now write the first three open things that come to mind. A few words each. [long pause] [long pause] You can add the rest after this. [steady] Look at the list. Nothing on it is lost now. [medium pause] Pick the one you were meant to be doing. Then close every tab that isn't that one. On the screen too. [brighter] Twenty-five minutes. One thing. [short pause] The list will wait for you.
```

## QA notes
- Grounding cues: **Both hands flat on the desk, feel the surface**. No batch-1 script shares the same primary cue; none uses feet/floor.
- Banned list checked: no 'close your eyes', 'deep breath', 'feet on the floor', imagery, mystical language, therapy claims.
- If the voice speaks a bracket tag aloud, delete the soft style tags ([gently] etc.) and keep only [short/medium/long pause].
