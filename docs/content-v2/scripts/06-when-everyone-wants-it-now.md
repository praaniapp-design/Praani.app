# 06 · When Everyone Wants It Now

```spec
id:              when-everyone-wants-it-now
type:            RESET (second track for urgent)
time window:     Anytime; chip priority midday/morning.
user state:      Multiple people (manager, client, other teams) each calling their ask 'urgent'. Feels trapped between them.
workplace:       Pings on Teams/WhatsApp, 'ASAP' emails, a manager forwarding a client escalation while another lead waits.
mechanism:       Clarify implicit deadlines (urgency is often unstated assumption) and make trade-offs explicit to stakeholders instead of silently absorbing them; reduces perceived lack of control.
before-state:    Pulled in several directions, silently trying to satisfy all.
after-state:     Real deadlines known; conflicts surfaced; one message sent.
grounding cue:   Look away from the screen to the farthest point you can see
target:          60–75 s spoken (hard max 90 s incl. 0.6 s pre + 1.5 s post roll); 100–150 words
actual words:    140
marked pauses:   2.25 s
est. duration:   72 s at 120 wpm (range 69–75 s at 125–115 wpm) + 2.1 s mastering pad = ~74 s file
words to avoid:  deep breath, feet on the floor, boundaries (jargon), 'push back', hustle, 'you've got this'
final action:    Send one 'by when exactly?' or one trade-off message now.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, sympathetic.*  (14 words, ~7 s)

Three people want something from you. [short pause] And every one of them has said, urgent.

### Normalise — *Warm, plain.*  (39 words, ~20 s)

When urgency comes from other people, it's easy to take all of it on as if it were yours. [short pause] But urgent often just means, it's on my mind right now. Most people haven't actually said when they need it.

### Shift — *Slightly firmer.*  (41 words, ~22 s)

Look away from the screen for a moment, to the farthest point you can see. [long pause] Now, for each request, there's one useful question. By when exactly do you need this? [short pause] Ask it plainly. Often the answer is this evening, or Friday.

### Practical — *Steady, practical; read the example line naturally, as speech.*  (34 words, ~18 s)

If two things really clash, don't quietly choose. Tell the people involved. I can do this one by three, and that one by six. Does that work? [medium pause] That isn't refusing. That's managing the work.

### Forward — *Brighter, decisive.*  (12 words, ~6 s)

Send one of those messages now. Then start on whatever's due first.

## Paste-ready TTS text (AI Studio → Generate speech → single speaker)

Style prompt: use the **Base style prompt** from VOICE-SPEC.md §3 verbatim, then append this track line:

> Track context: Multiple people (manager, client, other teams) each calling their ask 'urgent'. Feels trapped between them. Speak to them as a capable colleague who gets it. End on the final sentence settled, not rising.

```tts
[gently] Three people want something from you. [short pause] And every one of them has said, urgent. [warmly] When urgency comes from other people, it's easy to take all of it on as if it were yours. [short pause] But urgent often just means, it's on my mind right now. Most people haven't actually said when they need it. [a little firmer] Look away from the screen for a moment, to the farthest point you can see. [long pause] Now, for each request, there's one useful question. By when exactly do you need this? [short pause] Ask it plainly. Often the answer is this evening, or Friday. [steady] If two things really clash, don't quietly choose. Tell the people involved. I can do this one by three, and that one by six. Does that work? [medium pause] That isn't refusing. That's managing the work. [brighter] Send one of those messages now. Then start on whatever's due first.
```

## QA notes
- Grounding cues: **Look away from the screen to the farthest point you can see**. No batch-1 script shares the same primary cue; none uses feet/floor.
- Banned list checked: no 'close your eyes', 'deep breath', 'feet on the floor', imagery, mystical language, therapy claims.
- If the voice speaks a bracket tag aloud, delete the soft style tags ([gently] etc.) and keep only [short/medium/long pause].
