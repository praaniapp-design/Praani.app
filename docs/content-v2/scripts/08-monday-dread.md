# 08 · Monday Dread

```spec
id:              monday-dread
type:            RESET (weekly moment; Sunday evening–Monday morning)
time window:     Offered Sun 17:00 – Mon 11:00 (needs day-of-week rule, see PLAN §7). Until then: no time_blocks (untimed), so it never shows as a weekday alt.
user state:      Sunday evening or Monday morning; heavy anticipation of the week; nothing has happened yet.
workplace:       Sunday night after a weekend, or Monday commute/first login; long week of reviews, targets, meetings ahead.
mechanism:       Affective forecasting bias (we overestimate how bad future events will feel) + chunking: replace the whole week with a specific first hour, reducing anticipatory anxiety and making the start concrete.
before-state:    Whole week felt at once, heavy, vague.
after-state:     Week shrunk to a concrete first hour with a named first step.
grounding cue:   Let the chair or bed take your weight · unclench jaw
target:          60–75 s spoken (hard max 90 s incl. 0.6 s pre + 1.5 s post roll); 100–150 words
actual words:    141
marked pauses:   2.50 s
est. duration:   73 s at 120 wpm (range 70–76 s at 125–115 wpm) + 2.1 s mastering pad = ~75 s file
words to avoid:  deep breath, close your eyes, 'Monday blues are a mindset', TGIF, hustle, feet on the floor, 'new week new you'
final action:    Name the first thing you'll do when you sit down on Monday.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, low, understanding.*  (16 words, ~8 s)

It's that Sunday night, Monday morning feeling. [short pause] The week hasn't started, and it already feels heavy.

### Normalise — *Warm, slight smile.*  (21 words, ~11 s)

Most people feel the week most before it begins. [short pause] The dread is usually bigger than the Monday turns out to be.

### Shift — *Slightly firmer, clear.*  (35 words, ~18 s)

Part of why it feels so big is that you're looking at the whole week at once. Meetings, deadlines, people. [short pause] But nobody lives a week at once. You live it an hour at a time.

### Practical — *Steady, unhurried.*  (47 words, ~25 s)

Notice where you are right now. Let the chair, or the bed, take your weight. Unclench your jaw. [long pause] Now think only about the first hour of Monday. What's the first thing you'll do when you sit down? [medium pause] Make it simple. Check my calendar, then start the report.

### Forward — *Brighter, steady close.*  (22 words, ~11 s)

That's your Monday. Just the first hour. [short pause] The rest comes one piece at a time, and you'll handle it as it comes.

## Paste-ready TTS text (AI Studio → Generate speech → single speaker)

Style prompt: use the **Base style prompt** from VOICE-SPEC.md §3 verbatim, then append this track line:

> Track context: Sunday evening or Monday morning; heavy anticipation of the week; nothing has happened yet. Speak to them as a capable colleague who gets it. End on the final sentence settled, not rising.

```tts
[gently] It's that Sunday night, Monday morning feeling. [short pause] The week hasn't started, and it already feels heavy. [warmly] Most people feel the week most before it begins. [short pause] The dread is usually bigger than the Monday turns out to be. [a little firmer] Part of why it feels so big is that you're looking at the whole week at once. Meetings, deadlines, people. [short pause] But nobody lives a week at once. You live it an hour at a time. [steady] Notice where you are right now. Let the chair, or the bed, take your weight. Unclench your jaw. [long pause] Now think only about the first hour of Monday. What's the first thing you'll do when you sit down? [medium pause] Make it simple. Check my calendar, then start the report. [brighter] That's your Monday. Just the first hour. [short pause] The rest comes one piece at a time, and you'll handle it as it comes.
```

## QA notes
- Grounding cues: **Let the chair or bed take your weight · unclench jaw**. No batch-1 script shares the same primary cue; none uses feet/floor.
- Banned list checked: no 'close your eyes', 'deep breath', 'feet on the floor', imagery, mystical language, therapy claims.
- If the voice speaks a bracket tag aloud, delete the soft style tags ([gently] etc.) and keep only [short/medium/long pause].
