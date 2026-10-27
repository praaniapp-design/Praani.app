# 23 · Stop Replaying the Day

```spec
id:              stop-replaying-the-day
type:            RESET (night; sleep wind-down series 1/3)
series:          Sleep wind-down for work stress, part 1 of 3
time window:     Night 21–24. Time-locked: yes.
user state:      In bed or about to be; the day's conversations keep replaying.
workplace:       Lights low, phone nearby, not yet asleep.
mechanism:       Rumination and pre-sleep arousal: naming a thought as a replay and giving it a place to be dealt with tomorrow reduces its pull. Stimulus control: the phone moves out of reach.
before-state:    Replaying a meeting or message.
after-state:     The replay named, parked for tomorrow, phone out of reach.
grounding cue:   Put your phone on charge, out of arm's reach
target:          45–75 s spoken; hard max 90 s mastered file (incl. 0.6 s pre + 1.5 s post)
actual words:    109
marked pauses:   3.75 s
est. duration:   script estimate 58 s at 120 wpm → calibrated 55 s mastered file
words to avoid:  deep breath, count sheep, relax every muscle, close your eyes, sleep well promise, 'you will fall asleep'
final action:    Say 'that's tomorrow's problem' once and put the phone on charge, out of reach.
tags:            time_blocks=night; time_locked=yes; intents=cant_switch_off; moods=worried|overwhelmed|scattered; situations=switch_off; needs=let_go|calm; explore_group=life; explore_rank=10; related=before-sleep-park-tomorrow|the-day-is-over
status:          SCRIPT ONLY. Audio not rendered (Gemini daily cap). Row is status=draft: hidden until audio exists and passes QA.
voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)
```

## Script by section (with direction)

### Recognise — *Soft, low, matches the hour.*  (22 words, ~11 s)

It's late, and something from today is playing again. [short pause] A line from a meeting, or a message you wish you'd worded differently.

### Normalise — *Warm.*  (19 words, ~10 s)

That's what a tired mind does with the day's loose ends. [short pause] It isn't a sign that something is wrong.

### Shift — *Slightly firmer, one clear idea.*  (27 words, ~14 s)

Replaying it tonight changes nothing. It can't be fixed from bed. [short pause] But it can be looked at tomorrow, with a fresh head and a cup of tea.

### Practical — *Steady; real gaps.*  (22 words, ~14 s)

So say it quietly, once. That's tomorrow's problem. [long pause] Now put your phone on charge, somewhere you'd have to get up to reach. [long pause] [long pause]

### Forward — *Warmer, not louder; settled end.*  (19 words, ~10 s)

The day is finished, even if it isn't perfect. Whatever is left will still be there in the morning.

## Paste-ready TTS text

Render prompt (as used by `_gen/tts_render_batch.py`):

> Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line.

```tts
[gently] It's late, and something from today is playing again. [short pause] A line from a meeting, or a message you wish you'd worded differently. [warmly] That's what a tired mind does with the day's loose ends. [short pause] It isn't a sign that something is wrong. [a little firmer] Replaying it tonight changes nothing. It can't be fixed from bed. [short pause] But it can be looked at tomorrow, with a fresh head and a cup of tea. [steady] So say it quietly, once. That's tomorrow's problem. [long pause] Now put your phone on charge, somewhere you'd have to get up to reach. [long pause] [long pause] [brighter] The day is finished, even if it isn't perfect. Whatever is left will still be there in the morning.
```

## QA notes
- Grounding cue: **Put your phone on charge, out of arm's reach**.
- Ends on an action or a settled statement. No eyes-closed, breath-count or meditation wording.
- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice.
