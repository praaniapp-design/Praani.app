# 03 · Between Back-to-Back Meetings

```spec
id:              between-back-to-back-meetings
type:            HERO (midday slot, hero B / alternate)
time window:     Midday 11–14 (also offered afternoon). Not time-locked.
user state:      Just left one call, next starts in a minute. Head still in the last meeting; slightly behind.
workplace:       Back-to-back Teams/Zoom calls or walking between conference rooms; typical 10:30–16:00 meeting block.
mechanism:       Attention residue (Leroy, 2009): unfinished thoughts from a prior task degrade performance on the next. A one-line closure note (next step + owner) closes the loop; a single-outcome question primes the next meeting.
before-state:    Mind split across two meetings, dragging the last one in.
after-state:     Last meeting closed in one written line, one clear outcome for the next.
grounding cue:   Unclench jaw · drop shoulders
target:          60–75 s spoken (hard max 90 s incl. 0.6 s pre + 1.5 s post roll); 100–150 words
actual words:    130
marked pauses:   4.00 s
est. duration:   69 s at 120 wpm (range 66–72 s at 125–115 wpm) + 2.1 s mastering pad = ~71 s file
words to avoid:  deep breath, close your eyes, feet on the floor, 'be present', mindful
final action:    Write next step + owner for the meeting that ended; name one outcome for the next.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, quick-understanding; listener is short on time.*  (29 words, ~15 s)

One meeting just ended. The next one starts in a minute, maybe it already has. [short pause] And part of you is still in the last one, replaying what was said.

### Normalise — *Warm, plain, no lecture.*  (22 words, ~11 s)

That's normal. [short pause] Your attention doesn't switch rooms as fast as your calendar does. It lingers, unless you close the last meeting properly.

### Shift — *Slightly firmer.*  (31 words, ~17 s)

So let's close it. [short pause] Write one line. The single next step from that meeting, and who owns it. [long pause] [medium pause] Done. It's written down, so it doesn't have to stay in your head.

### Practical — *Steady, unhurried.*  (28 words, ~16 s)

Unclench your jaw. Let your shoulders drop. [long pause] Now the next meeting. One question. What do I need to come out of this one with? [medium pause] One outcome. Not five.

### Forward — *Brighter, forward energy.*  (20 words, ~10 s)

Hold that as you join. [short pause] You're not carrying the last meeting in with you. You're walking in for this one.

## Paste-ready TTS text (AI Studio → Generate speech → single speaker)

Style prompt: use the **Base style prompt** from VOICE-SPEC.md §3 verbatim, then append this track line:

> Track context: Just left one call, next starts in a minute. Head still in the last meeting; slightly behind. Speak to them as a capable colleague who gets it. End on the final sentence settled, not rising.

```tts
[gently] One meeting just ended. The next one starts in a minute, maybe it already has. [short pause] And part of you is still in the last one, replaying what was said. [warmly] That's normal. [short pause] Your attention doesn't switch rooms as fast as your calendar does. It lingers, unless you close the last meeting properly. [a little firmer] So let's close it. [short pause] Write one line. The single next step from that meeting, and who owns it. [long pause] [medium pause] Done. It's written down, so it doesn't have to stay in your head. [steady] Unclench your jaw. Let your shoulders drop. [long pause] Now the next meeting. One question. What do I need to come out of this one with? [medium pause] One outcome. Not five. [brighter] Hold that as you join. [short pause] You're not carrying the last meeting in with you. You're walking in for this one.
```

## QA notes
- Grounding cues: **Unclench jaw · drop shoulders**. No batch-1 script shares the same primary cue; none uses feet/floor.
- Banned list checked: no 'close your eyes', 'deep breath', 'feet on the floor', imagery, mystical language, therapy claims.
- If the voice speaks a bracket tag aloud, delete the soft style tags ([gently] etc.) and keep only [short/medium/long pause].
