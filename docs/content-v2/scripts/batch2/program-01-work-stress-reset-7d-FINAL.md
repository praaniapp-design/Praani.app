# 7-Day Work Stress Reset — FINAL (intros, cores, completion)

```spec
program id:   work-stress-reset-7d
format/day:   intro clip (≤20 s, spoken action) → core reset → action card + Better/Same check-in
day budget:   ≤ ~2 min total. All cores are live/review tracks with measured durations from assets/audio/resets/manifest.json
voice:        Callirrhoe · gemini-2.5-flash-preview-tts. Intro delivery: warm, a touch brighter than resets.
render:       each clip is its own file in program-wsr/ so `python tts_render_batch.py program-wsr/*.md` works (slug = file name)
```

| Day | Title | Intro words | Intro est (cal.) | Core reset (measured) | Day total | Action card |
|---|---|---|---|---|---|---|
| 1 | Notice the Load | 35 | 18 s (18 s) | `too-much-to-do` (73 s) | ~91 s | Write the three things taking up the most space in your head. |
| 2 | Decide Before the Inbox | 30 | 15 s (16 s) | `before-the-inbox-opens` (67 s) | ~83 s | Write your one thing and its time, before you open mail. |
| 3 | Not Everything Is Urgent | 31 | 16 s (16 s) | `when-everyone-wants-it-now` (69 s) | ~86 s | Ask one person: by when exactly do you need this? |
| 4 | Between Meetings | 27 | 14 s (15 s) | `between-back-to-back-meetings` (64 s) | ~79 s | After every meeting today: one line, next step and owner. |
| 5 | Respond, Don't React | 27 | 14 s (15 s) | `before-you-reply` (62 s) | ~76 s | Wait ten minutes before answering one message that stings. |
| 6 | Hold a Line | 32 | 16 s (17 s) | `saying-no-clearly` (71 s) | ~88 s | Say 'Let me check what I have and come back to you' once today. |
| 7 | Leave It at Work | 33 | 17 s (17 s) | `end-of-the-day-leave-work-where-it-is` (72 s) | ~90 s | Choose your shutdown line and say it when you close the laptop. |

**Completion clip** `wsr-complete`: 38 words, ~20 s.

**Completion card copy (text):** "Seven days done. You now have a reset for the load, the inbox, the urgent asks, the meetings, the replies, the yeses, and the end of the day. They're all in Explore, ready whenever work gets loud."

Unlock: one day per calendar day; catch-up allowed, max 2 days per sitting. Day 2 is best done before opening mail; if it's opened after 11:00 the card says "Do this tomorrow morning before mail."

Supersedes `../program-01-work-stress-reset-7d-intros.md` (batch-1 draft).
