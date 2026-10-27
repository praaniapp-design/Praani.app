# 01 · Just Need a Reset

```spec
id:              just-need-a-reset
type:            RESET (general / quick-reset fallback)
time window:     Anytime (no time lock). Default track for mood 'Okay, just need a reset' and proposed new QUICK_RESET_ID (replaces 60-Second Reset as the fallback).
user state:      Not in crisis. Mildly fried, been 'on' for hours, wants a minute where nothing is asked of them.
workplace:       Between tasks at the desk, after a long stretch of calls or screen work, before switching to the next thing.
mechanism:       Reframe rest as maintenance (removes guilt), then brief sensory anchoring (proprioception + single-object visual focus) to interrupt continuous partial attention, ending with a self-chosen next step (implementation intention).
before-state:    Low-grade buzz, slightly scattered, half-guilty about stopping.
after-state:     Body slightly looser, attention narrowed, one named next task.
grounding cue:   Roll shoulders once · look at one object · notice the chair · loosen jaw
target:          60–75 s spoken (hard max 90 s incl. 0.6 s pre + 1.5 s post roll); 100–150 words
actual words:    140
marked pauses:   4.25 s
est. duration:   74 s at 120 wpm (range 71–77 s at 125–115 wpm) + 2.1 s mastering pad = ~76 s file
words to avoid:  close your eyes, deep breath, breathe in/out, feet on the floor, relax, peace, journey, 'you deserve'
final action:    Name the one next thing in a few words and start it.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Softer, unhurried, matching a slightly tired listener.*  (22 words, ~11 s)

Nothing's wrong, exactly. [short pause] You've just been switched on for a while, and you want one minute where nobody asks you for anything.

### Normalise — *Warm, slight smile.*  (18 words, ~9 s)

That's a good instinct. [short pause] Most people only stop once they're running on empty. You're stopping earlier. That's smart.

### Shift — *Slightly firmer, clear; land 'It's maintenance.'*  (18 words, ~9 s)

So this isn't a break from work. [short pause] It's maintenance. A minute now makes the next hour work better.

### Practical — *Steady, plain, room in the pauses.*  (49 words, ~27 s)

Roll your shoulders back once, slowly. [short pause] Let them land a little lower. [medium pause] Now pick one thing near you. A cup, a pen, the edge of your laptop. Look at it properly for a moment. [long pause] Notice the chair holding your weight. [long pause] Let your jaw loosen. Let your hands go still.

### Forward — *Brighter, gently forward; final line ends down, not up.*  (33 words, ~17 s)

Good. [short pause] Before you go back, choose the one thing that comes next. Say it to yourself in a few words. [medium pause] That's where you start. A little slower than before, and a lot clearer.

## Paste-ready TTS text (AI Studio → Generate speech → single speaker)

Style prompt: use the **Base style prompt** from VOICE-SPEC.md §3 verbatim, then append this track line:

> Track context: Not in crisis. Mildly fried, been 'on' for hours, wants a minute where nothing is asked of them. Speak to them as a capable colleague who gets it. End on the final sentence settled, not rising.

```tts
[gently] Nothing's wrong, exactly. [short pause] You've just been switched on for a while, and you want one minute where nobody asks you for anything. [warmly] That's a good instinct. [short pause] Most people only stop once they're running on empty. You're stopping earlier. That's smart. [a little firmer] So this isn't a break from work. [short pause] It's maintenance. A minute now makes the next hour work better. [steady] Roll your shoulders back once, slowly. [short pause] Let them land a little lower. [medium pause] Now pick one thing near you. A cup, a pen, the edge of your laptop. Look at it properly for a moment. [long pause] Notice the chair holding your weight. [long pause] Let your jaw loosen. Let your hands go still. [brighter] Good. [short pause] Before you go back, choose the one thing that comes next. Say it to yourself in a few words. [medium pause] That's where you start. A little slower than before, and a lot clearer.
```

## QA notes
- Grounding cues: **Roll shoulders once · look at one object · notice the chair · loosen jaw**. No batch-1 script shares the same primary cue; none uses feet/floor.
- Banned list checked: no 'close your eyes', 'deep breath', 'feet on the floor', imagery, mystical language, therapy claims.
- If the voice speaks a bracket tag aloud, delete the soft style tags ([gently] etc.) and keep only [short/medium/long pause].
