# 26 · Before You Share Your Self-Review

```spec
id:              before-you-share-your-self-review
type:            RESET (appraisal week)
series:          Appraisal and deadline pack
time window:     Any time in working hours. Not time-locked.
user state:      Self-review written or half-written; unsure whether it undersells or oversells.
workplace:       Desk, document open, about to submit or discuss.
mechanism:       Self-affirmation and evidence listing: reading your own specific results counters the habit of discounting them. Choosing the strongest line sets a factual anchor.
before-state:    Doubting every line, about to water it down.
after-state:     Strongest point marked, review shared as written facts.
grounding cue:   Underline the strongest line in your self-review
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    100
marked pauses:   3.50 s
est. duration:   script estimate 54 s at 120 wpm → calibrated 51 s mastered file
words to avoid:  deep breath, close your eyes, 'believe in yourself', 'you deserve', boasting, shoulders
final action:    Underline the strongest result in your self-review, then submit it.
tags:            time_locked=no; intents=self_doubt; moods=doubting|worried; situations=conversation_ahead|decision; needs=confident|clear; explore_group=work; explore_rank=20; related=when-you-doubt-yourself|before-your-one-on-one
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, knowing.*  (16 words, ~8 s)

Your self-review is open, and you're second-guessing every line. [short pause] Is this too much, or too little?

### Normalise — *Warm.*  (17 words, ~8 s)

Most people undersell the quiet wins and over-explain the shaky ones. That's very common in appraisal week.

### Shift — *Slightly firmer; land 'facts, not feelings'.*  (23 words, ~12 s)

A self-review isn't a verdict on you. It's a short record of what you did. [short pause] Facts are easier to stand behind than adjectives.

### Practical — *Steady; real gaps.*  (32 words, ~19 s)

Read it once, as a stranger would. [long pause] Underline the strongest line, the one with a real result in it. [long pause] If a sentence has no fact behind it, cut it or add one. [long pause]

### Forward — *Brighter, settled end.*  (12 words, ~6 s)

That underlined line is your anchor. Share the review as it stands.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] Your self-review is open, and you're second-guessing every line. [short pause] Is this too much, or too little? [warmly] Most people undersell the quiet wins and over-explain the shaky ones. That's very common in appraisal week. [a little firmer] A self-review isn't a verdict on you. It's a short record of what you did. [short pause] Facts are easier to stand behind than adjectives. [steady] Read it once, as a stranger would. [long pause] Underline the strongest line, the one with a real result in it. [long pause] If a sentence has no fact behind it, cut it or add one. [long pause] [brighter] That underlined line is your anchor. Share the review as it stands.
```

## QA notes
- Grounding cue: **Underline the strongest line in your self-review**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
