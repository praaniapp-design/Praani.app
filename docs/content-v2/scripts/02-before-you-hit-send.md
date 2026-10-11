# 02 · Before You Hit Send

```spec
id:              before-you-hit-send
type:            RESET (second track for about_to_reply)
time window:     Anytime; chip priority midday/afternoon.
user state:      Message drafted, a flicker of doubt: tone, clarity, who's on it. Not angry (that is Before You Reply) — uncertain.
workplace:       Important email to a manager or client, a Teams/Slack message to a senior, a WhatsApp group update, an escalation with many people in CC.
mechanism:       Perspective-taking (read as the recipient, in their context) + a 3-item checklist that converts vague worry into specific, fixable checks; 'good enough and clear' counters perfectionist re-drafting.
before-state:    Hovering over send, re-reading in loops, vague unease.
after-state:     Three concrete checks done, message sent, attention released.
grounding cue:   Hands off the keyboard, resting on the desk
target:          60–75 s spoken (hard max 90 s incl. 0.6 s pre + 1.5 s post roll); 100–150 words
actual words:    138
marked pauses:   3.50 s
est. duration:   72 s at 120 wpm (range 70–76 s at 125–115 wpm) + 2.1 s mastering pad = ~75 s file
words to avoid:  deep breath, calm down, relax, 'trust yourself', feet on the floor
final action:    Run the three checks, fix only what fails, send.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, close, a little knowing.*  (17 words, ~9 s)

Your message is written. [short pause] Your finger is near send. And something in you wants one more look.

### Normalise — *Warm, matter-of-fact.*  (21 words, ~11 s)

That's worth listening to. [short pause] Once it's sent, it gets read the way they read it, not the way you meant it.

### Shift — *Slightly firmer; clear change of angle.*  (31 words, ~16 s)

So take your hands off the keyboard and rest them on the desk for a moment. [long pause] Now read it once more, as them. Busy, on their phone, between two other things.

### Practical — *Steady, crisp, each check its own beat.*  (48 words, ~26 s)

Three quick checks. [short pause] Is the main point in the first two lines? [medium pause] Is it clear what you need from them, and by when? [medium pause] Is there any line that sounds sharper than you actually feel? [medium pause] Fix only what fails. Don't rewrite the rest. And look once at who's copied.

### Forward — *Brighter, decisive; last line settled.*  (21 words, ~11 s)

Clear and on time beats perfect and late. [short pause] Read it once. Then send it, and move on to the next thing.

## Paste-ready TTS text (AI Studio → Generate speech → single speaker)

Style prompt: use the **Base style prompt** from VOICE-SPEC.md §3 verbatim, then append this track line:

> Track context: Message drafted, a flicker of doubt: tone, clarity, who's on it. Not angry (that is Before You Reply) — uncertain. Speak to them as a capable colleague who gets it. End on the final sentence settled, not rising.

```tts
[gently] Your message is written. [short pause] Your finger is near send. And something in you wants one more look. [warmly] That's worth listening to. [short pause] Once it's sent, it gets read the way they read it, not the way you meant it. [a little firmer] So take your hands off the keyboard and rest them on the desk for a moment. [long pause] Now read it once more, as them. Busy, on their phone, between two other things. [steady] Three quick checks. [short pause] Is the main point in the first two lines? [medium pause] Is it clear what you need from them, and by when? [medium pause] Is there any line that sounds sharper than you actually feel? [medium pause] Fix only what fails. Don't rewrite the rest. And look once at who's copied. [brighter] Clear and on time beats perfect and late. [short pause] Read it once. Then send it, and move on to the next thing.
```

## QA notes
- Grounding cues: **Hands off the keyboard, resting on the desk**. No batch-1 script shares the same primary cue; none uses feet/floor.
- Banned list checked: no 'close your eyes', 'deep breath', 'feet on the floor', imagery, mystical language, therapy claims.
- If the voice speaks a bracket tag aloud, delete the soft style tags ([gently] etc.) and keep only [short/medium/long pause].
