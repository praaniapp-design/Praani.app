# Content audit: is ₹1,999 a year an easy yes for a corporate employee?

**Date:** 15 Oct 2026 · **Scope:** the whole repo content, read from the real scripts and metadata. Analysis only: no app code or content was changed.
**Sources read:**
- the 23 reset transcripts in `docs/reset-transcripts/`
- all 21 v2 reset scripts and all 28 program-clip scripts in `docs/content-v2/scripts/`
- `docs/track-intake-template.csv`
- `moment/content/{mind,resets,programs,tracks.generated,resetAudio}.ts`
- `moment/logic/{mindRoute,routeReset}.ts`
- `data/breathingTechniques.ts`
- `data/guidedVideos.ts`, `deskYogaVideos.ts`, `stretchMobilityVideos.ts`, `psychHubWorkplaceVideos.ts`
- `data/yoga-courses.ts`
- `assets/audio/**`
- `services/billing/contentAccess.ts`
- `components/membership/MembershipValueStack.tsx`
- `constants/MembershipPricing.ts` and `ProductCopy.ts`

Audio durations were measured with ffprobe, or taken from `tracks.generated.ts`. I also ran the real routing code over every mood × situation × need combination at five times of day.

## Verdict in five lines

1. **The core product is genuinely good.** The 44 voice resets are specific to workplace moments, short (50.3 minutes in total, 68.6 seconds on average), and each ends with one concrete action. I found no generic meditation feel in the 23 scripts I read in full, or in the 21 new script files.
2. **What is sold is not what is gated.** The value stack on the membership screen lists the 44 resets, the short courses and "What's on your mind?". But no code in `moment/` checks membership. That content is free to everyone. The paywall only covers Breathe (all but 3 techniques), the 17 illustrated yoga sessions (all but the first) and the video lessons (all but the first video of each playlist). So the user is asked to pay for things they already have.
3. **The paid-looking content is the weakest content.** The Desk yoga hub is almost entirely third-party YouTube videos: Yoga With Adriene, Sarah Beth Yoga and a channel labelled "Praani Stretch". It includes 28 of 56 unique yoga videos over 20 minutes, "Yoga for Swimmers", "Yoga for Golfers", wheelchair yoga, a 44-minute trauma video and HIIT. It dilutes a tight, credible product and carries rights and credibility risk.
4. **The ₹1,999 price is not "a year".** The work-email price runs "until 31 March". Bought today (15 Oct) that is 167 days, about ₹12 a day. It reaches the "about ₹5.5 a day" figure only if bought on 1 April.
5. **Depth is the real conversion risk.** There are 44 resets, 24 program days and 22 unique program cores. A person who uses it daily will have heard everything within about 7 weeks. That is enough to prove value in the first 2–3 weeks, but it is thin to justify a full year unless the paid layer keeps giving (programs and the routing depth).

---

## 1. Inventory counts (real)

### Voice resets (Moment)
| Item | Count | Detail |
|---|---|---|
| Original founder tracks | **23** | `status=live`, `added` blank. 27.3 min in total, 57.1–91.4 s each, average 71 s. |
| Review-status tracks, shipped in the build | **9** | before-the-inbox-opens, between-back-to-back-meetings, before-sleep-park-tomorrow, just-need-a-reset, before-you-hit-send, when-everyone-wants-it-now, too-many-tabs-open, monday-dread, pick-the-one-thing. `status=review`, added 2026-10-11. 10.1 min, 61.6–69.8 s. The build only excludes `draft`, so these are in the app. |
| New "reset" type (batch 2) | **12** | live, added 2026-10-11. 12.9 min, 60.7–68.8 s. |
| **Total resets in the app** | **44** | **50.3 min of narration.** Average 68.6 s. |
| Resets over the 75 s soft cap | 6 | start-your-day 84.1 s, midday 76.1 s, before-an-important-meeting 75.8 s, after-a-difficult-interaction 88.2 s, before-a-difficult-conversation 83.9 s, 60-second-reset **91.4 s** (over the 90 s hard max). |
| Program clips (audio shipped) | **28** | 24 day intros plus 4 completion clips. 8.1 min in total, 14.9–21.8 s each. |
| Narrated audio in total | **about 58 min** | 50.3 min of resets plus 8.1 min of program clips. |

**Voice:** the 21 newer resets and all 28 program clips use one documented synthetic voice (Gemini TTS, "Callirrhoe", locked 2026-10-11 in `docs/content-v2/VOICE-SPEC.md`). The 23 originals are a different voice, run faster (the spec says 140–170 wpm against the 115–125 target), and their provenance is not documented anywhere I could find.

### Programs
| Program | Days | Unique cores | Clip time per day |
|---|---|---|---|
| Work Stress Reset | 7 | 7 | about 17 s intro plus 60–76 s core, roughly 1.5 min |
| Calm Before Meetings | 5 | 5 | same |
| Switch Off After Work (evenings, unlock after 17:00) | 5 | 5 | same |
| Confidence at Work | 7 | 7 | same |
| **Total** | **24 days** | **22 unique** | Two cores repeat across programs: `end-of-the-day-leave-work-where-it-is` (WSR day 7 and SOA day 1) and `when-you-feel-criticised` (CBM day 5 and CAW day 2). |

All four are `released` and playable. The "Soon" note in `docs/CONVICTION-CHECK-2026-10-11.md` is stale.

### "What's on your mind?" taxonomy
- 8 moods, 15 situations and 5 needs.
- Tracks per situation (first-class tags): too_much 13, low_energy 6, switch_off 6, conversation_ahead 6, urgent 5, setback 5, criticised 4, cant_focus 4, cant_start 3, about_to_reply 3, and **someone_upset 2, mistake 2, waiting 2, decision 2, say_no 2**.
- Tracks per mood: worried 20, overwhelmed 18, scattered 17, drained 14, upset 13, doubting 12, stuck 7, okay 5.
- Simulated routing (real code, five times of day): 134–143 mood/situation/need combinations per time. **100% resolve as a strong fit, with zero fallbacks.** 34–36 distinct tracks are surfaced as the pick or an alternative at each time.
- **Never the primary pick in any combination:** 60-second-reset, before-a-presentation, going-back-and-forth, when-your-manager-asks-for-more, when-you-compare-yourself, and monday-dread (it has a Sunday-evening to Monday-11:00 window, so it can't appear on the Wednesday I tested). They reach the user only as alternatives, via Explore, or in a program.
- "Stuck" leads to only 4–5 situations. "Okay, just need a reset" leads to 2–5.

### Time-of-day coverage (tracks whose `time_blocks` include the slot)
| Slot | Tracks | Time-locked heroes |
|---|---|---|
| Morning | 4 | start-your-day-with-clarity, before-the-inbox-opens |
| Midday | 4 | midday-reset-without-losing-momentum, between-back-to-back-meetings |
| Afternoon | 6 | when-the-day-feels-heavy, get-the-afternoon-back |
| Evening | 5 | end-of-the-day, on-the-way-home, working-late-again |
| Night | 4 | the-day-is-over, before-sleep-park-tomorrow, working-late-again |

25 tracks have no time lock and are available at any time. Monday Dread has a weekly window.

### Breathe
- **8 visible techniques:** Box (beginner), 4-7-8 (intermediate), Coherent (beginner), Physiological sigh (beginner, 60 s), Ujjayi, Diaphragmatic, Bhramari (advanced) and Long exhale.
- 6 more are hidden in code: kapalabhati, pursed-lip, sama-vritti, sitali, alternate-nostril and lion's breath.
- 3 programs (morning-clarity, deep-calm-stack, focus-sprint), each of 3 steps. 60 s, 120 s, 180 s or 300 s sessions.
- It is a **visual and audio-cue pacer**, not spoken content. When the paywall is on, 3 techniques are free: box, coherent and physiological-sigh.

### Desk yoga (video)
- **Hub playlists:** Office break (9 videos), Neck and shoulders (8), Chair yoga (10), Lower back (16), Stress (23) and Stretch (19).
- **Totals:** 66 yoga slots, **56 unique videos, 1,150 minutes (19.2 hours)**, plus 19 stretch videos. That makes 75 unique videos in the hub.
- **Length:** only 13 of the 56 yoga videos are 12 minutes or less. 28 are over 20 minutes and 8 are over 30.
- **Authors:** Yoga With Adriene for all five yoga playlists in the hub. The Stretch playlist is labelled "Praani Stretch" but is a set of YouTube videos (HIIT, trampoline, calisthenics, a belly-fat challenge and others).
- **Other video libraries, in code but not in the Desk hub:**
  - Psych Hub, 25 workplace mental-health videos
  - The Code Lucky, 9 "Health at Work" videos
  - 6 breath videos
  - 2 calm-down videos
  - 30-day, 7-day and total-body yoga
  - Daily Workout
  - 3 Brahma Kumaris videos

  I found no visible navigation path to these from the Desk yoga hub.

### Illustrated yoga sessions (pose timer)
- 17 sessions of 8–15 minutes, with 4–10 poses each, plus a 5-day "starter" journey.
- Only reachable by direct link. The Yoga Home and Yoga Explore routes redirect to Desk yoga (`/video`), so users cannot browse to them.

### Walk
- No content. It is a phone-sensor step and pace tracker with a duration picker (5–30 min) and a saved summary, with no guidance audio.

### Sounds
- **8 loops** at 120 s each (7.7 MB in total): Rain, Ocean waves, Forest stream, Fireplace, Summer night, Quiet café, Deep calm and Brown noise.
- Plus the "Cosmic Waves" background bed. 7 are CC0 recordings from named sources; Brown noise is a Praani original; licences are recorded in `assets/audio/sounds/LICENSE.md`.

### Where the paywall actually bites (from `contentAccess.ts`)
| Area | Free when the paywall is on |
|---|---|
| Moment resets, programs, "What's on your mind?", Sounds, Walk | **Everything** (no membership check in code) |
| Breathe | 3 of 8 techniques |
| Illustrated yoga sessions | the first course only |
| Video lessons | the first video of each playlist, plus the Daily Flow videos |
| Custom yoga builder | paid only |

The paywall is only active when billing is configured (`isPaywallEnabled`). I cannot tell from the repo whether it is on in production.

---

## 2. What's strong (keep)

1. **The script craft of the 23 originals.** Each is 150–205 words and:
   - names a concrete moment ("someone has asked you to take on one more thing", "you're waiting for an answer and there's nothing more you can do")
   - gives one decision rule
   - ends on a next action
   - Standouts: *Saying No Clearly* (it hands over actual sentences: "I can take this up but I'll need to move something else. What should I prioritize?"), *Before You Reply* ("choose the outcome first, then choose your words"), *When You Doubt Yourself*, *When You're Waiting for an Answer*.
2. **The new scripts have a real spec behind them.** Each has a recognise / normalise / shift / practical / forward structure, a word budget, a single action, a list of words to avoid and a grounding cue. This is the strongest quality control in the repo.
3. **Situation specificity.** Titles read as moments an employee actually has: "When Your Manager Asks for More", "Before Your One-on-One", "When They Haven't Replied Yet", "Working Late Again", "After a Tough Appraisal". This is the product's moat. Nothing in the Desk yoga hub or the breath library is as differentiated.
4. **The routing works.** 100% strong-fit resolution and no dead ends in simulation, with a score that avoids repeating what you did today and a "better/same" outcome loop.
5. **The program day shape.** 17-second intro, 1-minute reset, a one-line real-world action ("Ask one person: by when exactly do you need this?", "Wait ten minutes before answering one message that stings"). The actions are what turn audio into behaviour and are the best answer to "why would I come back tomorrow".
6. **Program arcs are logically ordered.**
   - WSR moves from notice, to decide, to triage, to meetings, to replies, to boundaries, to shutdown.
   - SOA ends on the right note (phone outside arm's reach).
   - CAW moves from "what you know" to feedback, appraisal, visibility, saying no upward, comparison and setbacks.
   - Completion copy is plain with no badges.
7. **Time awareness.** Time-locked heroes, a Monday window, evening-only SOA unlock, and the "Right now" row. No other wellness app I can see in this repo does this.
8. **Sounds are clean and licensed.** All CC0 or original, with the licence record kept.
9. **Safety:** the video lessons that discuss suicide show India helplines (Tele-MANAS) before play.
10. **Breathe: the Physiological sigh (60 s), Box and Coherent** are well suited to "I have a minute before a meeting". Keep them as the free breath taste.

---

## 3. What to modify

| # | Item | Change | Why |
|---|---|---|---|
| M1 | Program intro text in `moment/content/programs.ts` | The on-screen intro for SOA days 2–5 and CAW days 1–7 is a 5–14-word stub (e.g. "Evening five. The last one.") while the audio the user hears is about 30 words. Replace each with the exact spoken script from `docs/content-v2/scripts/program-*/` (same words). | The screen and the voice disagree on 11 of the 24 days. It looks unfinished, and the text is shown always. |
| M2 | `60-second-reset` (91.4 s) | Trim to ≤75 s, or rename it ("The Breath Minute") so the title does not promise a minute it overruns. | It breaks the founder's own 90 s hard cap, and the name overpromises. It is also one of the six tracks that never gets recommended. |
| M3 | 5 tracks over 75 s (start-your-day 84.1, midday 76.1, important-meeting 75.8, difficult-interaction 88.2, difficult-conversation 83.9) | Re-cut the two longest (difficult-interaction, start-your-day) to about 70 s. | The pitch is "one-minute resets". 6 of 44 do not match, and they carry the first-impression slots (morning and midday heroes). |
| M4 | Opening cue repetition in the 23 originals | "Feel your feet on the floor" appears in **16 of 23** originals, and "You don't need to…" in 15. Re-record or edit about 6 of them to the v2 cue-rotation rule (no cue in more than 25% of tracks). Start with the ones people hear first: `when-the-day-feels-heavy`, `before-an-important-meeting`, `when-you-feel-drained`, `when-you-cant-focus`, `when-you-doubt-yourself`, `after-a-difficult-interaction`. | A daily user hears the same ritual within a week, and it reads as a template. This is the main thing that could make it feel like generic meditation. |
| M5 | Voice consistency | Pick one voice for the library. At minimum, put the provenance of the 23 originals on record, and add a plain "voice generated" disclosure line in About if any track is synthetic. Do not pitch the voice as human unless it is. | There are two voices at two paces in one product. A corporate buyer who asks "who is this?" needs a straight answer. |
| M6 | Membership value stack | Replace "44 one-minute resets" with an accurate range: **"44 voice resets, 1 to 1½ minutes"**, or fix the six long tracks (M2, M3). Add the programs' day counts ("24 days across 4 courses"). Add Breathe and Desk yoga only once the paywall gives them real weight. | The stack currently counts items that are all free. Be precise or fix the gate. |
| M7 | The ₹1,999 price statement | Say "₹1,999 · access until 31 March" in the first line near the price, and compute any per-day figure from the real remaining days. Remove or replace `perDay()` unless it uses the days left. | Today ₹1,999 buys 167 days (about ₹12 a day). Presenting it as "a year" or "₹5.5 a day" would be inaccurate and is the kind of thing that destroys trust with HR buyers. |
| M8 | Desk yoga hub curation | Show **only** videos of 15 minutes or less that fit a workday, and only the unique ones (see section 4). Re-title the hub "Desk yoga" with duration chips. | Today it is 56 unique videos, only 13 under 12 minutes. |
| M9 | The "Praani Stretch" channel label | Remove the channel label, or attribute the real source of each video. | It reads as Praani-produced and misattributes third-party video. |
| M10 | The "HR Approved" badge on the Psych Hub playlist (`data/guidedVideos.ts`) | Remove it unless there is written evidence. | It is an unsubstantiated claim. |
| M11 | Thin situations (someone_upset 2, mistake 2, waiting 2, decision 2, say_no 2) | Don't record new tracks first. Re-tag existing ones so the alternatives are more relevant. Example: `before-you-hit-send` and `before-you-reply` both cover "about to reply". `after-a-difficult-interaction` and `when-someone-upset-you` overlap strongly (see section 4). | The picker is already good at fit. Cheap tagging gets more variety. |
| M12 | Docs hygiene | `docs/CONVICTION-CHECK-2026-10-11.md` says three programs are "Soon", but all four are released. `docs/employee-kit.md` line 4 names a specific employer's email domain and an "honor system" rule. Remove that before anyone external reads the repo. | Stale and risky internal notes. |

---

## 4. What to remove or hide

| # | Item | Action | Why |
|---|---|---|---|
| R1 | Desk yoga: 28 videos over 20 minutes, especially the 8 over 30 (PTSD 44 min, Blanket Yoga 40, Yoga for Stress Relief 38, Yoga for the Spine 37, Relaxation 34, Stress Management 32, 30-Minute Stress 32, Back Pain Basics 31) | Hide from the hub. | They are not "short videos you can do at work". A 40-minute video does not help someone with a 60-second problem. |
| R2 | Off-brand yoga in the workday hub: Yoga for Swimmers, Yoga for Golfers, Dolphin Pose, Heart Chakra, Gentle Wheelchair, Yoga on an Airplane, Discipline: Breath Journey, Yoga for Weight Loss (in the library), Yoga for Creating Space | Hide. | They contradict "for your workday" and read as an unedited import. |
| R3 | Duplicates inside the hub: *Neck and Shoulder Relief* appears 5 times across the playlists, *Yoga at Your Desk* ×2, *5-Min Quick Stress Fix* ×2, *7-Min Couch Potatoes* ×2, *Hands, Fingers, Wrists* ×2, *10-Min Neck/Shoulders/Upper Back* ×2, *Yoga To Slow Your Roll* ×2 | Keep one placement each. | 66 slots are 56 videos. Repeats make the library look padded. |
| R4 | The whole "Stretch" playlist's non-wellness items (Trampoline Cardio, Sweaty HIIT, Belly Fat Challenge, 8 Min Better Than a 1-Hour Run, Calisthenics, Cyclists stretch, Strength) | Remove from the hub. | It is fitness content, not stress or desk relief. Keep only the 5–16-minute stretch routines. |
| R5 | Psych Hub: "Filing Mental Health Parity Appeal", "Mental Health Rights at Work", "What is a Crisis Center?", "Mental Health Terms Everyone Should Know" | Keep hidden and out of the product. | These are US-specific (law, system), irrelevant to an Indian corporate user. Keep the playlist hidden. |
| R6 | Rights and credibility check on embedded third-party video | **Before charging for it**, confirm in writing that each channel (Yoga With Adriene, Sarah Beth Yoga, Psych Hub, The Code Lucky, Brahma Kumaris, and the stretch uploaders) permits embedding inside a paid product. Psych Hub clips are also trimmed (`startSec: 10, endPadSec: 6`), which cuts the creator's intro and outro. I cannot judge permission from the repo. | If permission is not in writing, a paid wrapper around free YouTube content is the weakest part of the offer, and the part a buyer or a creator would challenge. |
| R7 | Illustrated yoga sessions (17) | Either surface them properly (so they are a real product) or remove them from the paid pitch. They are currently unreachable. | Dead content cannot be part of the ₹1,999 story. |
| R8 | Hidden breath techniques (6) and the Daily Flow week | Leave hidden. | They were already judged weak or duplicate in code comments. Do not market them. |
| R9 | Near-duplicate resets | Merge or demote: `when-someone-upset-you` vs `after-a-difficult-interaction`; `when-you-feel-drained` vs `when-the-day-feels-heavy` (the opening and the "one useful thing" decision rule are close; the second adds only a water break); `when-you-cant-start` vs `pick-the-one-thing`. Check overlap by ear before cutting. | They cover the same moment with the same move. |
| R10 | "60-Second Reset" as an Explore top item | Move it behind the new "Just Need a Reset". | It is breath-led and off the product's own voice rule, and it is the longest track. |

---

## 5. Gaps / what more is needed (only what is required, ranked)

1. **A reason the paid layer keeps giving: a content cadence, not 50 more clips.** (Highest priority.) The free taste is complete, and there are 24 program days to run. The product needs a monthly release rhythm of 1 new program or 4–6 new resets, so a member who finishes in 7 weeks has a reason to stay. It is a plan, not a build, and the value story depends on it.
2. **A Focus / Starting program (5 days), built from tracks that already exist** (`when-you-cant-start`, `when-you-cant-focus`, `too-many-tabs-open`, `pick-the-one-thing`, `when-everything-feels-urgent`) plus 5 intros of about 17 s. *Why:* cant_focus (4 tracks) and cant_start (3) are the daytime situations that remain without a program, and "Work Stress Reset" does not cover them. It costs about 90 s of new audio.
3. **A second, differently angled track for the five thin situations** (someone upset, mistake, waiting, decision, say no). Only after M11 re-tagging, and only for the situations where testing shows a person hears the same track twice. *Why:* each has 2 tracks, and a daily user will hit the repeat first there.
4. **Remote / work-from-home start and stop** (1 track). *Why:* the library covers the office commute ("On the Way Home") and desk moments, and the only WFH piece is a third-party video. Include it only if the buyer audience works from home often. I have no evidence of that in the repo, so confirm first.
5. **The "First 90 Days as a Manager" program** (planned in `PLAN.md` as phase 2 / B2B). *Why:* it is the one planned program that serves a different buyer, and it is only worth doing when HR, not the individual, is the purchaser. Defer until there is a B2B conversation.
6. **Not needed, deliberately:** more breathing techniques, more sound loops, more yoga videos, long meditations or sleep stories. None would raise the value story, and the plan itself says "no long-form sessions, no sleep stories".
7. **Open question, not a recommendation:** regional-language voice (Hindi or Hinglish). There is no evidence in the repo of demand, so test a single track before committing.

---

## 6. Free vs paid split recommendation

**The problem.** The free taste is not "a taste". It is the entire product (the 44 resets, 4 programs, the picker, Sounds, Walk), and the paid items are the weakest, third-party items. A sceptical employee who has everything for free has no reason to pay, and one who is asked to pay for a long YouTube list will feel misled.

**The rule.** Everything that earns trust is free for the first 7 days of use and the single best answer to every situation. Everything that deepens the habit is paid.

| Free (always) | Paid (membership) |
|---|---|
| **The 10 time-slot heroes**: 5 slots × 2 | **The other 34 resets**, and the "alternatives" the picker offers |
| "Just Need a Reset" (the fallback) | **All four programs** after the free Day 1 and Day 2 of the Work Stress Reset (so people feel the arc: day 1 notice, day 2 decide) |
| **"What's on your mind?" returns the primary track** for any answer. The user always gets one real, specific reset. | **The picker's second and third picks**, "better/same" history, and the "related" chain |
| 3 Breathe techniques (box, coherent, physiological sigh) | The other 5 Breathe techniques and the breath programs |
| Sounds, all 8 loops (cheap to give, and they keep the app open all day) | Sounds under a reset (the bed) is already free; keep it free |
| Walk (zero marginal cost) | |
| The first video of each Desk yoga playlist | Full Desk yoga playlists, **after the curation in section 4** |
| | **Earbuds**, on the work-email plan only |

**What I would change in the code (for the CTO, not done here):** add a membership check to the Moment resets (the free list above), the program days beyond the free two, and the picker's alternatives. `contentAccess.ts` has no Moment entry at all.

**Why this split holds:**
- The free layer is strong because a user gets a specific, good answer to the exact situation they typed, at once.
- The paid layer is clearly more: 4 programs of 24 days, 34 more resets and the picker's depth, which are the product's differentiated parts.
- The Desk yoga videos are not the reason to pay. Do not lead with them.

**A caution on revenue assumptions:** I have no usage or conversion data. This split is a hypothesis to test, not a forecast.

---

## 7. The ₹2,000 value story, in plain words

**What you actually get, counted from the repo today:**
- **44 short voice resets**, 50 minutes in total (about 1 minute each) for the moments that wreck a workday: the inbox, the urgent asks, the meetings, the replies, saying no, criticism, doubt, working late, switching off.
- **4 short courses, 24 days**, about 1½ minutes a day each. Each day gives you one action to do at work: "Ask one person: by when exactly do you need this?", "Wait ten minutes before answering one message that stings."
- **"What's on your mind?"**: 3 taps, then the right reset out of those 44. It covers 15 situations and 8 moods.
- **8 breathing techniques** with a visual pacer, **8 sound loops** and a **Walk** tracker.
- **Desk yoga videos**: a long list of third-party videos. Treat these as a bonus, not the reason, until they are curated.
- **Free Praani earbuds worth ₹1,500** with the work-email plan (₹1,999). The ₹3,999 plan does not include them.
- **One payment. It does not renew.**

**The honest price maths.**
- ₹1,999 with a work email runs **until 31 March**. Today (15 Oct) that is 167 days, about **₹12 a day**. In April it is about ₹5.5 a day.
- Net of the earbuds' stated ₹1,500 retail value, the audio and courses cost about **₹499**. That is a legitimate, clear point: **"The earbuds are most of the price, and you get the app with them."** It is the strongest line in the whole offer, and it is already how the product frames it. Keep it factual: say "worth ₹1,500", not "free" without the condition.

**What it will and won't do.**
- It will give a corporate employee 1 minute that actually helps in a bad moment, in a voice that sounds like a capable colleague, plus a daily action.
- It will not replace therapy. The safety copy already says so, and the crisis resources are India-specific.
- A daily user will have heard everything in about 7 weeks (44 resets plus 24 program days), so the long-term promise needs the cadence in section 5.

**Why it is not yet an easy yes:** the free tier shows all of it, the paid tier does not clearly add more, and the longest content is the least differentiated. Fix the split (section 6) and curate the video (section 4), and the offer becomes simple: *specific voice help for the hard moments of the workday, plus a 24-day habit, plus earbuds.*

**What I did not and could not verify:** no usage data, retention, conversion or user reviews exist in the repo, and none are cited here. The routing and counts are from code. How the audio sounds was judged from scripts and metadata. I did not listen to every file.

---

## 8. Prioritised action list

**Do now (no recording needed)**
1. **Decide and implement the free/paid gate** (section 6). It is the single biggest lever. Today nothing in Moment is gated, so what the membership screen sells is free. (CTO)
2. **Fix the price copy:** "₹1,999 · until 31 March", no "a year" or per-day figure unless computed from remaining days. (M7)
3. **Curate Desk yoga:** keep about 20–25 unique videos of ≤15 minutes, remove duplicates, off-brand and long items (R1–R4), drop the "Praani Stretch" label and the "HR Approved" badge (M9, M10).
4. **Get written permission or a licence** for every embedded channel before charging (R6). If not obtainable, remove those videos from the paid pitch and lean on the audio.
5. **Fix the program text mismatch** (M1): paste the spoken scripts into `programs.ts` for 11 days.
6. **Confirm the review sign-off** for the 9 `status=review` tracks that are already in the build.

**Do next (small recordings or edits)**
7. Re-cut `60-second-reset` and `after-a-difficult-interaction` to ≤75 s (M2, M3). Rename the former.
8. Re-record or edit about 6 originals to break the "feet on the floor" pattern (M4).
9. Settle the voice question and add a disclosure line if synthetic (M5).
10. Re-tag to give the thin situations better alternatives (M11).
11. Update the membership value stack to the accurate range and add program day counts (M6).

**Then (new content, only these)**
12. Focus / Starting 5-day program from existing tracks plus 5 intros (gap 2).
13. A monthly release cadence plan, so year-long members see new content (gap 1).
14. A second angle for thin situations, only if testing shows repeats (gap 3).
15. Remote-work start/stop and the manager program only after confirming the buyer (gaps 4, 5).

**Clean up**
16. Remove the stale "Soon" claim in the old conviction doc, and the employer-domain line in `docs/employee-kit.md` (M12).
17. Put the 17 illustrated yoga sessions in the product or out of the pitch (R7).
