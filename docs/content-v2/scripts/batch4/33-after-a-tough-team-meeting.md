# 33 · After a Tough Team Meeting

```spec
id:              after-a-tough-team-meeting
type:            RESET (manager moment)
series:          Manager and team moments
time window:     Any time in working hours. Not time-locked.
user state:      Just delivered hard news or a hard decision to your team, or held a tense discussion.
workplace:       Back at the desk or between rooms, the team's reactions still in your head.
mechanism:       Attention residue and role strain: leaders often carry the team's reactions as their own. Separating what you decided from how people felt, and choosing one follow-up, closes the loop.
before-state:    Replaying faces and comments, doubting the decision.
after-state:     Decision separated from reactions, one follow-up chosen.
grounding cue:   Write the one sentence you want your team to remember
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    102
marked pauses:   3.25 s
est. duration:   script estimate 54 s at 120 wpm → calibrated 51 s mastered file
words to avoid:  close your eyes, deep breath, 'good leaders', 'be strong', blame, shoulders
final action:    Write the one sentence you want the team to remember from the meeting.
tags:            time_locked=no; intents=someone_upset; moods=overwhelmed|drained|upset; situations=someone_upset|setback; needs=let_go|clear; explore_group=work; explore_rank=23; related=after-the-meeting-ends|after-a-difficult-interaction
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, steady.*  (18 words, ~9 s)

That meeting was hard. [short pause] You're replaying the faces and the comments, and wondering if you handled it right.

### Normalise — *Warm.*  (22 words, ~11 s)

When you're the one delivering a tough message, you carry the team's reaction as well as your own. That weight is normal.

### Shift — *Slightly firmer.*  (22 words, ~11 s)

Two things are true. The decision was yours to make, and how people feel about it was never fully yours to control.

### Practical — *Steady; real gap for writing.*  (27 words, ~16 s)

Write one sentence you want the team to remember from that meeting. [long pause] [long pause] If a follow-up is needed, add the name of the person to speak to first. [long pause]

### Forward — *Brighter, settled end.*  (13 words, ~6 s)

Send it or schedule it for later. For now, the meeting is closed.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] That meeting was hard. [short pause] You're replaying the faces and the comments, and wondering if you handled it right. [warmly] When you're the one delivering a tough message, you carry the team's reaction as well as your own. That weight is normal. [a little firmer] Two things are true. The decision was yours to make, and how people feel about it was never fully yours to control. [steady] Write one sentence you want the team to remember from that meeting. [long pause] [long pause] If a follow-up is needed, add the name of the person to speak to first. [long pause] [brighter] Send it or schedule it for later. For now, the meeting is closed.
```

## QA notes
- Grounding cue: **Write the one sentence you want your team to remember**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
