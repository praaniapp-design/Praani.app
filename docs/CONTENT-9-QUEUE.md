# Content-9 voice queue

Voice: Callirrhoe, gemini-2.5-flash-preview-tts, free tier (100 requests a day per project; a script uses 1–3 requests). Voice only, no music under it.

## How to render the next batch
1. `python3 docs/content-v2/_gen/render_b5.py` (renders batch 5 in priority order, skips finished FLACs, QA-checks each take with faster-whisper and re-takes mismatches).
2. `python3 docs/content-v2/_gen/gen_b5.py` flips rendered rows to live.
3. `node scripts/build-resets.js` then `npx jest`. Commit the FLAC, MP3, CSV and generated files together.
4. `python3 docs/content-v2/_gen/gen_queue9.py` refreshes this file.

## Batch 5: voiced and live (34 of 34)

| id | shelf | length |
|---|---|---|
| cant-switch-off-in-bed | sleep | 62.6 s |
| awake-at-3am | sleep | 60.2 s |
| thoughts-on-loop | sleep | 59.2 s |
| body-scan-for-bed | sleep | 88.6 s |
| short-nap-reset | sleep | 62.5 s |
| after-a-late-finish | sleep | 52.3 s |
| heart-racing-right-now | anxious | 61.2 s |
| ground-in-five-senses | anxious | 60.7 s |
| dread-before-a-big-day | anxious | 62.7 s |
| worried-about-my-health | anxious | 63 s |
| after-the-panic-passes | anxious | 62.1 s |
| about-to-snap | angry | 55.8 s |
| after-i-lost-my-temper | angry | 55.9 s |
| stuck-in-traffic | angry | 58.3 s |
| heated-in-the-room | angry | 54.4 s |
| running-on-empty | burnout | 60.7 s |
| feeling-numb | burnout | 71.8 s |
| a-day-off-that-doesnt-rest | burnout | 54.9 s |
| too-tired-to-care | burnout | 63.5 s |
| after-an-argument-at-home | home | 56.8 s |
| leave-work-at-the-door | home | 55.4 s |
| caring-for-a-parent | home | 58.7 s |
| lonely-in-a-new-city | home | 76.3 s |
| guilt-about-family-time | home | 51.6 s |
| bills-on-my-mind | money | 54.9 s |
| comparing-salaries | money | 50.1 s |
| unexpected-expense | money | 52.7 s |
| fw-day1-one-breath | start | 59.7 s |
| fw-day2-body | start | 60.1 s |
| fw-day3-thoughts | start | 48.2 s |
| fw-day4-feelings | start | 47.2 s |
| fw-day5-pause | start | 47.6 s |
| fw-day6-rest | start | 54.5 s |
| fw-day7-your-kit | start | 48.6 s |

## Batch 5: still to voice (0)

Order: sleep, anxious, burnout, first week, anger, home, money. Scripts: `docs/content-v2/scripts/batch5/`.

| id | shelf | words |
|---|---|---|

## Batch 4 scripts still to voice (12)

Skipping `after-you-read-your-rating` (duplicate of the appraisal and criticism tracks). Scripts: `docs/content-v2/scripts/batch4/`. Render with `_gen/tts_render_batch.py`.

| id | title |
|---|---|
| commute-reset | Commute Reset |
| stop-replaying-the-day | Stop Replaying the Day |
| write-tomorrows-first-task | Write Tomorrow's First Task |
| the-last-screen-of-the-day | The Last Screen of the Day |
| before-you-share-your-self-review | Before You Share Your Self-Review |
| the-night-before-a-deadline | The Night Before a Deadline |
| desk-eye-break | Quick Eye Break |
| desk-posture-reset | Desk Posture Reset |
| desk-neck-release | Desk Neck Release |
| desk-stand-and-walk-break | Stand and Walk Break |
| after-a-tough-team-meeting | After a Tough Team Meeting |
| before-giving-feedback | Before Giving Feedback |

## Yoga and Breathe clips: 107 remaining

Tracked in `docs/YOGA-VOICE-QUEUE.md`; run `npm run build:yoga-voice` after the daily quota resets. Hidden sessions appear by themselves once their clips pass QA.

## Hidden or merged on 2026-10-28 (none of the original 23)

| item | what happened | why |
|---|---|---|
| when-they-havent-replied | hidden from Explore and chips | duplicate of When You're Waiting for an Answer |
| going-back-and-forth | hidden from Explore and chips | duplicate of the difficult-decision reset |
| when-everyone-wants-it-now | hidden from Explore and chips (still Day 3 of Work Stress Reset) | overlaps Too Much to Do, Everything Feels Urgent, Pick the One Thing |
| close-my-day (clip) | merged: evening bookend now plays Close the Laptop | same job, weaker clip |
| meeting-hard-talk (clip) | merged: Meeting Coach plays Before a Difficult Conversation | same job, 45 s vs 84 s full reset |
| desk-water (clip, 32 s) | reclassified as on-screen text only | advice, not a reset |

## Clips under 45 s, reclassified

Desk eyes, posture and stand (33–41 s), meeting one-on-one and client (37–39 s) and the three pranayama intros (38–48 s) are now counted as tool cues inside their tools, not as resets. They are not listed in Explore and are not counted in the reset library. Lengthening them is optional and low priority.
