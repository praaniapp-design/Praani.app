# Praani Content Plan v2

Status: plan and scripts only. No app code was changed. Every new row in `tracks-v2.csv` is `status=draft` and uses only tag ids that already exist in `moment/content/mind.ts` and `resets.ts`, so rows can be pasted into `docs/track-intake-template.csv` and built with no code change. The few code changes these features need are listed in §7 for the CTO.

**Hard length rule (founder):** every reset runs 45–75 s, with a hard max of 90 s. That is about 100–150 words at 115–125 wpm. A program day is at most ~2 min in total: a ≤20 s intro, one short reset, and a one-line action. There are no 3–5 min sessions anywhere. Any existing track over 75 s (60-Second Reset 89.7 s, After a Difficult Interaction 86.5 s, Before a Difficult Conversation 82.1 s, Start Your Day 82.6 s) is never used as a program core unless the day still fits in 2 min.

**Positioning in one line:** *Praani is the 60-second voice reset for the hard moments of a workday.* It is not meditation. Every track leaves you with one concrete next action.

---

## 1. Content architecture

Praani has three content layers and no more:

| Layer | What it is | Length | Where it appears |
|---|---|---|---|
| **(a) Time heroes** | One reset per time slot, 2 per slot rotating | 60–75 s | Moment (green FAB) hero |
| **(b) Situation resets** | The library: one moment, one problem, one action | 45–75 s | "What's on your mind?", chips, Explore |
| **(c) Programs** | 5–10 day sequences of existing and new resets | ≤2 min/day | Explore → Programs row, Home "Continue · Day 3 of 7" card |

There are no long-form sessions, no sleep stories, and no ambient tracks in this plan.

### 1(a) Time-based heroes: 2 per slot, alternating by day

| Slot | Hours | Hero A (existing) | Hero B (new) | Special override |
|---|---|---|---|---|
| Morning | 05–11 | Start Your Day With Clarity | **Before the Inbox Opens** (batch 1) | **Monday Dread** replaces both on Monday 05–11 (and is offered Sun 17–24) |
| Midday | 11–14 | Midday Reset Without Losing Momentum | **Between Back-to-Back Meetings** (batch 1) | — |
| Afternoon | 14–17 | When the Day Feels Heavy | **Get the Afternoon Back** (batch 2) | — |
| Evening | 17–21 | End of the Day, Leave Work Where It Is | **On the Way Home** (batch 2) | Sunday evening: Monday Dread offered as alt #1 |
| Night | 21–05 | The Day Is Over | **Before Sleep, Park Tomorrow** (batch 1) | — |

Rotation rule (default): A plays on even days of the year and B on odd days. If the day's hero is already done today, the other one is promoted (the anti-repeat logic already does this). Until the CTO adds the day rotation (§7), B goes in the CSV with `is_hero=no`, the slot listed first in `time_blocks`, and its row placed **directly after the slot's hero row**. That makes it alt #1, so it already gets promoted after A is played, with no code change. Batch 1 covers morning, midday and night first because those are the highest-traffic slots. Afternoon and evening heroes are the first two tracks in batch 2.

### 1(b) Situation resets library

- **Rule: every situation has at least 2 tracks** before any situation gets a third. This plan fixes the six single-track situations the audit found: urgent, decision, waiting, can't focus, about to reply, and say no. Batch 1 covers urgent, can't focus and about to reply. Batch 2 covers decision, waiting and say no.
- Each track = one moment + one psychological mechanism + one action you can do in under a minute. If two tracks would carry the same instruction, they are one track.
- The second track for a situation takes a **different angle** (self vs. others, emotional vs. practical, before vs. after) rather than repeating the first track in different words:

| Situation | Existing (angle) | New second track (angle) |
|---|---|---|
| urgent | When Everything Feels Urgent (self-prioritise) | When Everyone Wants It Now (other people's urgency: clarify and negotiate) |
| cant_focus | When You Can't Focus (attention drifting) | When Your Head Has Too Many Tabs Open (open loops: offload) |
| about_to_reply | Before You Reply (angry/charged reply) | Before You Hit Send (anxious/perfectionist send: 3 checks) |
| decision | When You Need to Make a Difficult Decision (clarify options) | When You Keep Going Back and Forth (rumination: set a deadline) |
| waiting | When You're Waiting for an Answer (outcome) | When They Haven't Replied Yet (social: "seen", no reply) |
| say_no | Saying No Clearly (peer/anyone) | When Your Manager Asks for More (upward trade-off) |
| "just need a reset" | 60-Second Reset (breath-led, 90 s, off-voice) | **Just Need a Reset** (non-breath, 3 varied anchors, next step) → becomes the quick-reset fallback |

- **Grounding-cue rotation (enforced by script review):** no cue can appear in more than 25% of tracks. Batch-1 primary cues are shoulder roll + one object + chair (01), hands off keyboard onto desk (02), unclench jaw/drop shoulders (03), warm cup/palms on desk (04), heavy hands in bed (05), farthest point away from screen (06), palms flat on desk surface (07), and let chair/bed take your weight (08). Feet/floor is retired for v2.

### 1(c) Programs

There are five programs, released in this order: **7-Day Work Stress Reset** (launch) → Calm Before Meetings (5 days) → Switch Off After Work (5 evenings) → Confidence at Work (7 days) → First 90 Days as a Manager (phase 2, B2B upsell). The full outlines are in §3.

Program rules:
- Each day = ≤20 s intro (with the day's action spoken in it) → one core reset ≤75 s → a text card showing the action + Better/Same check-in. The total is ≤2 min.
- One day unlocks per calendar day. Catching up is allowed, but at most 2 days per sitting.
- The core is an existing track where one fits, so programs mostly reuse the library. Only the intros are program-specific audio.
- Every program ends with a completion card and a short line in the same voice. Reward copy stays plain, with no badges or confetti talk.

### 1(d) Explore IA (decided)

**Order of Explore, top to bottom:**
1. **Search field** (titles, first lines, situation labels; on-device). It is always present, so it already scales when the library grows.
2. **Programs** as a horizontal row of **cards**. These are the only cards in Explore. The program in progress comes first with "Day 3 of 7 · 2 min", then unstarted programs in release order, then completed ones with a tick. At most 5 programs show in the row and the rest go behind "All programs".
3. **Right now**: 3 **rows** picked for the current time slot (hero A/B plus the most relevant alt). The rows change through the day, so Explore never feels static.
4. **Three shelves of rows**, renamed for how employees think (the group keys stay `work|mind|life`, only the display copy changes):
   - `work` → **"During the workday"**: meetings, messages, priorities, focus, starting, saying no
   - `mind` → **"When it gets to you"**: criticism, doubt, setbacks, mistakes, feeling overlooked, comparison
   - `life` → **"Switching off"**: end of day, way home, nights, Monday dread
   Each shelf shows **5 rows max**, then "See all · 24". The "More resets / Newly added" shelf is retired. New tracks instead get a **"New" pill** for 14 days and sort into their shelf.
5. **Quick reset** as a single row at the bottom: Just Need a Reset.

**Cards vs rows:** programs get cards because they are multi-day, have progress, and deserve visual weight. Tracks get **rows** (title · one-line situation · "1 min" · played tick), because rows are scannable and stay calm at 100+ items. The repeated identical orb image on every row goes away.

**Filters (on "See all" and search results only, never on Explore home):** one chip row for **Need** (Calm · Get clear · Feel confident · Let it go · Get going) and an optional **Situation** chip row. A **length filter is not needed**, because every track is 45–90 s. Show the real "1 min" or "1:15" on each row instead. Filters with no results are hidden.

**Ordering inside a shelf:** `explore_rank` sets the editorial order. After the user has 5+ check-ins, tracks they rated "Better" move up by one position and tracks they rated "About the same" twice drop below the fold. Ranking never hides anything.

**How it scales to 100+ without clutter:** Explore home stays capped at search + 1 program row + 3 "right now" rows + 3 shelves × 5 rows + 1 quick row, which is about 22 items however big the library gets. All depth lives behind "See all" (filterable lists) and search. When a shelf passes ~40 tracks, its "See all" page groups rows under situation sub-headers (e.g. "Meetings", "Messages", "Priorities"). That is a display change only, with no new data.

---

## 2. Ranked list: next 20 new resets

Batch 1 (scripts in `scripts/`) = ranks 1–8. Batch 2 = 9–16. Batch 3 = 17–20. All are 60–75 s targets (hard max 90 s). Tags use the existing vocabulary only. Columns: mood / situation / need are listed primary-first.

| # | Title (id) | Mood | Situation | Need | Time block | Hero? | Target | Psych mechanism | Why it matters (employee + company) |
|---|---|---|---|---|---|---|---|---|---|
| 1 **B1** | **Just Need a Reset** (`just-need-a-reset`) | okay, scattered, drained | low_energy, cant_focus | calm, clear | anytime | — | 60–75 s | Rest reframed as maintenance (removes guilt) + 3 varied sensory anchors + self-chosen next step (implementation intention). | Most-tapped path ('Okay, just need a reset') currently lands on the slot hero or a 90 s breath track that breaks the voice rules. A short, non-breathy general reset is the everyday habit loop; habitual use is what renewals and HR usage reports are built on. |
| 2 **B1** | **Before You Hit Send** (`before-you-hit-send`) | worried, doubting, scattered | about_to_reply | clear, confident | anytime | — | 60–75 s | Perspective-taking (read as the busy recipient) + 3-item checklist turns vague worry into fixable checks; 'clear and on time beats perfect'. | Second about_to_reply track. Covers the anxious/perfectionist send, not the angry reply. Fewer re-drafts, clearer asks, fewer reply-all accidents: time saved for the employee, fewer escalations for the company. |
| 3 **B1** | **Between Back-to-Back Meetings** (`between-back-to-back-meetings`) | scattered, drained, overwhelmed | conversation_ahead, too_much, low_energy | clear, get_going | midday, afternoon | Hero B (midday) | 60–75 s | Attention residue (Leroy 2009): one-line closure note (next step + owner) closes the last meeting; one-outcome question primes the next. | Midday hero B. Back-to-back calls are the No.1 corporate day pattern. Better meetings and fewer dropped action items are a benefit HR can actually see. |
| 4 **B1** | **Before the Inbox Opens** (`before-the-inbox-opens`) | okay, overwhelmed, scattered | too_much, urgent | clear, get_going | morning | Hero B (morning) | 60–75 s | Proactive start: choose one priority + time slot before input arrives (implementation intention). | Morning hero B, so mornings don't repeat. Protects deep work, and owning your priorities is the core of the 'worth paying for' promise. |
| 5 **B1** | **Before Sleep, Park Tomorrow** (`before-sleep-park-tomorrow`) | worried, overwhelmed, scattered | switch_off | let_go, calm | night | Hero B (night) | 60–75 s | Cognitive offloading: writing tomorrow's to-do list before bed reduces pre-sleep rumination (Scullin et al. 2018). | Night hero B. Sleep is the top stress complaint. A concrete pen-and-paper action works better than 'relax', and it's an earbuds-in-bed moment. |
| 6 **B1** | **When Everyone Wants It Now** (`when-everyone-wants-it-now`) | overwhelmed, upset, scattered | urgent, too_much | clear, confident | anytime | — | 60–75 s | Surface implicit deadlines ('by when exactly?') + make trade-offs explicit to stakeholders instead of silently absorbing them; restores perceived control. | Second urgent track. The existing one is about self-prioritising; this one is about other people's urgency. Fewer silent overloads, earlier flags to managers. |
| 7 **B1** | **When Your Head Has Too Many Tabs Open** (`too-many-tabs-open`) | scattered, overwhelmed, stuck | cant_focus, too_much | clear, get_going | anytime | — | 60–75 s | Open loops (Zeigarnik); writing a plan for unfinished goals reduces their intrusion (Masicampo & Baumeister 2011); then one task, one screen, 25 min. | Second cant_focus track. Mental clutter is the commonest focus killer. Measurable: a 25-minute focused block. |
| 8 **B1** | **Monday Dread** (`monday-dread`) | worried, drained, stuck | cant_start, switch_off | get_going, calm | Sun eve–Mon morn | Weekly override | 60–75 s | Affective forecasting bias + chunking: shrink the week to a concrete first hour with a named first step. | Weekly, predictable, very relatable moment that gives Praani a reason to send a Sunday 8 pm nudge. Strong retention hook; Monday absenteeism and lateness matter to HR. |
| 9 **B2** | **Get the Afternoon Back** (`get-the-afternoon-back`) | drained, scattered, stuck | low_energy, cant_focus | get_going, clear | afternoon | Hero B (afternoon) | 60–75 s | Re-scoping (goal adjustment): drop to the 2 things that can realistically finish by close; a posture reset and short stand-up for the post-lunch dip. | Afternoon hero B. Replaces guilt about the lost morning with a realistic plan. The 2-5 pm productivity dip is where companies lose the most hours. |
| 10 **B2** | **On the Way Home** (`on-the-way-home`) | drained, worried, upset | switch_off | let_go, calm | evening | Hero B (evening) | 60–75 s | Psychological detachment + transition ritual (boundary theory): name one thing that went OK, one thing parked, then a cue to switch roles (person at home, not employee). | Evening hero B. A commute or WFH 'room change' moment built for earbuds, which makes the free TWS earbuds part of the habit. Detachment predicts next-day energy. |
| 11 **B2** | **Before a Presentation** (`before-a-presentation`) | worried, doubting | conversation_ahead | confident, calm | anytime | — | 60–75 s | Arousal reappraisal (Brooks 2014: 'I'm ready/excited' beats 'calm down') + rehearse only the first 30 seconds + slow first sentence. | High-stakes, high-anxiety moment that a generic meeting track doesn't cover. Visible confidence wins are what employees tell colleagues about. |
| 12 **B2** | **After a Tough Appraisal** (`after-a-tough-appraisal`) | upset, doubting, drained | criticised, setback | let_go, clear | anytime | — | 60–75 s | Separate rating from worth; delay the reaction (no resignation or angry mails for 24 h); pull out one controllable thing; write two questions for the manager. | Appraisal cycles (April and Oct/Nov in most Indian companies) drive attrition spikes. Helps people respond instead of quitting impulsively, which HR will value. |
| 13 **B2** | **When You Keep Going Back and Forth** (`going-back-and-forth`) | stuck, worried | decision | clear, confident | anytime | — | 60–75 s | Reversible vs irreversible decisions + satisficing + a decision deadline ('I decide by 4 pm with what I know'). | Second decision track, for rumination after the options are already clear. The existing one is about clarifying options. |
| 14 **B2** | **When They Haven't Replied Yet** (`when-they-havent-replied`) | worried, doubting | waiting, about_to_reply | calm, let_go | anytime | — | 60–75 s | Ambiguity breeds negative interpretation: generate two neutral explanations, set a specific follow-up time, return to work. | Second waiting track, for the social side of waiting ('seen' with no reply from the manager or client). The existing one is about outcomes. |
| 15 **B2** | **When Your Manager Asks for More** (`when-your-manager-asks-for-more`) | overwhelmed, worried | say_no, too_much | confident, clear | anytime | — | 60–75 s | Upward trade-off framing ('which of these should move?'): turns no into a prioritisation question; respects hierarchy (high power distance) while protecting capacity. | Second say_no track. Saying no to a manager is much harder than saying no to a peer in Indian workplaces. Prevents silent overload and burnout. |
| 16 **B2** | **When You Feel Left Out or Overlooked** (`feeling-left-out-or-overlooked`) | upset, doubting | setback, criticised | let_go, confident | anytime | — | 60–75 s | Separate fact from story; ask one direct, non-accusing question; make one contribution visible this week. | Credit taken, not invited, passed over: quiet drivers of disengagement and attrition that nobody else addresses. |
| 17 **B3** | **When Plans Change at the Last Minute** (`when-plans-change-last-minute`) | upset, overwhelmed, scattered | urgent, setback | calm, clear | anytime | — | 60–75 s | Brief acceptance step (name the frustration) and then re-plan in three questions: what still stands, what's changed, what's first. | Shifting client and leadership priorities are endemic in services and IT firms. Shortens the frustration to recovery time. |
| 18 **B3** | **Before Your One-on-One** (`before-your-one-on-one`) | worried, doubting | conversation_ahead | confident, clear | anytime | — | 60–75 s | Agenda ownership: walk in with one update, one ask, one question; avoids passive status-only meetings. | Better 1:1s are the single biggest lever on manager relationships, so HR teams care about this one. |
| 19 **B3** | **Working Late Again** (`working-late-again`) | drained, overwhelmed | switch_off, too_much | let_go, clear | evening, night | — | 60–75 s | Stopping rule: choose a good-enough stopping point, write where to restart (closes the loop), fix a hard stop time. | Late-night work spirals into burnout. A gentle, practical stop without preaching work-life balance. |
| 20 **B3** | **When You Compare Yourself** (`when-you-compare-yourself`) | doubting, upset | setback | confident, let_go | anytime | — | 60–75 s | Upward social comparison ends up being compared against a highlight reel; switch the reference to your own past self and one next skill. | Peer promotions and LinkedIn posts are the top envy triggers for 25–35-year-olds. Keeps people focused on growing where they are. |

## 3. Programs

Same format for every program: **intro (≤20 s, includes the spoken action) → core reset (≤75 s; existing where it fits) → action card + Better/Same**. Day total ≤ ~2 min.

### 7-Day Work Stress Reset (FIRST, launch) · `work-stress-reset-7d`

**Goal:** Launch program. In one week, give employees a toolkit for the 7 most common stress points of a workday: load, priorities, urgency, meetings, messages, saying no, switching off. Success = 7 small behaviours tried, and ≥60% 'Better' check-ins.

| Day | Title | Intro (≤20 s) opens with… | Core reset | Action for the day |
|---|---|---|---|---|
| 1 | Notice the Load | "Day one. This week is about carrying work without it carrying you." | `too-much-to-do` (existing) | Write the three things taking up the most space in your head. |
| 2 | Decide Before the Inbox | "Day two. Yesterday you saw the load." | `before-the-inbox-opens` (new) | Before you open mail tomorrow, write your one thing and its time. |
| 3 | Not Everything Is Urgent | "Day three. A lot of stress at work isn't the work." | `when-everyone-wants-it-now` (new) | Ask one person: by when exactly do you need this? |
| 4 | Between Meetings | "Day four. Meetings drain you more when you carry one into the next." | `between-back-to-back-meetings` (new) | After every meeting today: one line, next step and owner. |
| 5 | Respond, Don't React | "Day five. Some messages land hard." | `before-you-reply` (existing) | Wait ten minutes before answering one message that stings. |
| 6 | Hold a Line | "Day six. Saying yes to everything is one of the quietest sources of stress." | `saying-no-clearly` (existing) | Say 'Let me check what I have and come back to you' once today. |
| 7 | Leave It at Work | "Day seven. This week you practised choosing first, asking when, pausing, and holding a line." | `end-of-the-day-leave-work-where-it-is` (existing) | Choose your shutdown line and say it when you close the laptop. |

**Completion copy:** "Seven days done. You now have a reset for the inbox, the urgent asks, the meetings, the replies, the yeses, and the end of the day. They're all in Explore, ready whenever work gets loud."

*Notes:* Intros scripted: `scripts/program-01-work-stress-reset-7d-intros.md`. 3 of the 7 cores are batch-1 tracks, so the program ships together with batch 1.

### Calm Before Meetings (5 days) · `calm-before-meetings-5d`

**Goal:** Walk into any meeting, presentation or hard conversation steadier, and recover faster when it doesn't land.

| Day | Title | Intro (≤20 s) opens with… | Core reset | Action for the day |
|---|---|---|---|---|
| 1 | Walk In Steady | "Day one. Most meeting nerves come from not knowing what you're walking in for." | `before-an-important-meeting` (existing) | Before your next meeting, write the one outcome you want. |
| 2 | The First Thirty Seconds | "Day two. If the first thirty seconds go well, the rest usually follows." | `before-a-presentation` (new) | Say your opening line out loud once before you present. |
| 3 | Say the Hard Thing | "Day three. Some conversations you've been putting off." | `before-a-difficult-conversation` (existing) | Write the one sentence you must say, before the conversation. |
| 4 | Your One-on-One | "Day four. Your one-on-one is your meeting too." | `before-your-one-on-one` (new) | Bring one update, one ask, one question to your next 1:1. |
| 5 | When It Didn't Land | "Day five. Not every meeting goes to plan." | `when-you-feel-criticised` (existing) | Write one thing that went well and one thing to change. |

**Completion copy:** "Five days, five meetings' worth of practice. You have a way into any room, and a way out of it."

*Notes:* Needs batch-2 tracks `before-a-presentation` and batch-3 `before-your-one-on-one`. Day 3 core is 82 s, so keep that intro ≤15 s to hold the 2-minute day.

### Switch Off After Work (5 evenings) · `switch-off-after-work-5d`

**Goal:** Five evenings to build a clear end to the workday so it doesn't follow you home or into bed.

| Day | Title | Intro (≤20 s) opens with… | Core reset | Action for the day |
|---|---|---|---|---|
| 1 | Close the Laptop | "Evening one. Work ends when you decide it does, not when the inbox is empty." | `end-of-the-day-leave-work-where-it-is` (existing) | Say your shutdown line when you close the laptop. |
| 2 | The Way Home | "Evening two. The space between work and home is where switching off starts." | `on-the-way-home` (new) | No work apps on the way home today. |
| 3 | When You're Still Working | "Evening three. Some days run late." | `working-late-again` (new) | Set a stop time and write where you'll restart. |
| 4 | Park Tomorrow | "Evening four. Tomorrow keeps you up only when it has nowhere to go." | `before-sleep-park-tomorrow` (new) | Write tomorrow's list before bed. |
| 5 | The Day Is Over | "Evening five. The last one." | `the-day-is-over` (existing) | Charge your phone outside arm's reach tonight. |

**Completion copy:** "Five evenings. You've closed the laptop, come home, stopped on time, parked tomorrow and ended the day. Keep the one that worked best and do it tonight too."

*Notes:* Evening-locked unlocks: each day becomes available from 17:00. Needs batch-2 `on-the-way-home` and batch-3 `working-late-again`.

### Confidence at Work (7 days) · `confidence-at-work-7d`

**Goal:** Seven days to separate your performance from your worth, handle feedback and appraisals, get seen, and say no upward.

| Day | Title | Intro (≤20 s) opens with… | Core reset | Action for the day |
|---|---|---|---|---|
| 1 | What You Actually Know | "Day one. Confidence isn't feeling sure. It's acting on what you know." | `when-you-doubt-yourself` (existing) | Write three things you did well this month. |
| 2 | Feedback Without the Sting | "Day two. Feedback stings, and some of it is still useful." | `when-you-feel-criticised` (existing) | From one piece of feedback, write the one useful line. |
| 3 | After the Appraisal | "Day three. A rating is information about this cycle, not about you." | `after-a-tough-appraisal` (new) | Write two questions to ask your manager. |
| 4 | Being Seen | "Day four. Good work that nobody sees doesn't count for much at review time." | `feeling-left-out-or-overlooked` (new) | Share one piece of your work with one person who should see it. |
| 5 | Saying No Upward | "Day five. Saying no to your manager is a skill, not a risk." | `when-your-manager-asks-for-more` (new) | Ask 'which of these should move?' once this week. |
| 6 | Your Own Measure | "Day six. Someone else's progress isn't your scoreboard." | `when-you-compare-yourself` (new) | Write one line: what you can do now that you couldn't a year ago. |
| 7 | After a Setback | "Day seven. Confident people still have setbacks. They just recover faster." | `after-a-setback` (existing) | Name the lesson in one sentence, then let the rest go. |

**Completion copy:** "Seven days. You've looked at what you actually know, taken the useful part of feedback, and made your work visible. That's what confidence at work looks like. It's a practice, not a feeling."

*Notes:* Time it for the appraisal cycles (launch push in March/April and Sept/Oct). Needs 4 batch-2/3 tracks.

### First 90 Days as a Manager (phase 2, 10 sessions over ~13 weeks) · `first-90-days-manager`

**Goal:** A phase-2 B2B upsell for HR and L&D: support for new managers across their first 90 days, with 10 short sessions released across 13 weeks.

| Day | Title | Intro (≤20 s) opens with… | Core reset | Action for the day |
|---|---|---|---|---|
| 1 | From Colleague to Manager | "Week one. You got the role. Now the job changes." | `f90-colleague-to-manager` (new) | Write one thing you'll do differently and one you'll keep. |
| 2 | Your First Team Meeting | "Week one. Your first team meeting sets the tone." | `before-an-important-meeting` (existing) | Open your team meeting with what you want this team to be known for. |
| 3 | Before Giving Tough Feedback | "Week two. The feedback you avoid becomes the problem you manage later." | `before-giving-tough-feedback` (new) | Write the situation, the behaviour, the impact, in one line each. |
| 4 | Let Them Do It | "Week three. Doing it yourself is fast today and slow forever." | `when-you-want-to-do-it-yourself` (new) | Delegate one task with a clear 'done' and a check-in time. |
| 5 | When the Team Misses a Deadline | "Week four. It will happen. What matters is the next hour." | `when-your-team-misses-a-deadline` (new) | Send the stakeholder update before you start the review. |
| 6 | Caught in the Middle | "Week six. You're the bridge now, both ways." | `caught-in-the-middle` (new) | Take two options, not a complaint, to your manager. |
| 7 | When Someone Is Struggling | "Week seven. You'll notice it before anyone says it." | `when-someone-on-your-team-is-struggling` (new) | Have one private check-in; know where your company's support line is. |
| 8 | Saying No for Your Team | "Week nine. Protecting your team's capacity is part of the job." | `when-your-manager-asks-for-more` (new) | Protect one deadline for your team this week. |
| 9 | Doubting You're Ready | "Week eleven. Most new managers feel this. Few say it." | `when-you-doubt-yourself` (existing) | Write one decision you got right this quarter. |
| 10 | Protect Your Own Time | "Week thirteen. Ninety days. Now look after the manager." | `protecting-your-own-time` (new) | Block one two-hour slot for your own work next week. |

**Completion copy:** "Ninety days. You've led the meetings, given the hard feedback, delegated, protected your team and looked after yourself. You're not new at this any more."

*Notes:* Needs 6 manager tracks (rows in the CSV as phase-2 drafts). Sold as an add-on to companies; unlocks weekly, not daily. The 'someone is struggling' day must point to the company's EAP/helpline and make no clinical claims.


## 4. Reserves (after rank 20)
- **After Being Talked Over** (someone_upset, upset). Mechanism: reclaim the floor with one sentence next time; let the moment go.
- **Back After Leave** (cant_start, morning). Mechanism: triage the backlog by consequence, not by date, and tell the team one priority.
- **Before a Salary or Promotion Conversation** (conversation_ahead, confident). Fits the Confidence program v2.

## 5. Tagging: what's possible now vs. proposed

Everything in `tracks-v2.csv` uses **existing** ids. Two situation ids are worth adding later (CTO, ~10 lines in `mind.ts` + labels). They are not needed for launch:
- `overlooked`: "Feeling left out or overlooked" → When You Feel Left Out or Overlooked, When You Compare Yourself
- `meetings`: "Back-to-back meetings" → Between Back-to-Back Meetings, Before Your One-on-One
Until then these tracks are tagged `setback|criticised` and `conversation_ahead|too_much` respectively, and they route correctly.

## 6. Production pipeline (per track)
1. Script in `scripts/NN-id.md` (spec header + sections + paste-ready block). Word count is computed, not guessed.
2. Render in Gemini TTS per `VOICE-SPEC.md` (3 takes, pick best). Export WAV 24 kHz+.
3. Drop the WAV into `audio-source/resets/<id>.wav`, paste the CSV row into `docs/track-intake-template.csv` (B heroes go directly after their slot's hero row), set `status=live`, then `npm run build:resets`. The build already handles trim, 0.6 s pre / 1.5 s post, −16 LUFS / −1.5 dBTP, 64 kbps mono MP3.
4. QA checklist (VOICE-SPEC §7) and `npm test`. If the mastered file is over 90 s, cut words. Don't speed up the voice.
5. Save the final spoken text to `docs/reset-transcripts/<id>.txt`.

Script acceptance rules (every new script):
- Arc in order: Recognise → Normalise → Shift → Practical → Forward. Each section is 1–4 sentences.
- 100–150 words, ≤75 s estimated with pauses, hard max 90 s mastered.
- Banned: "close your eyes", "take a deep breath"/any breath-count instruction, peaceful-place imagery, mystical/spiritual words, "journey", "manifest", therapy or clinical claims, motivational-poster lines, "[banned wording]"/"[banned wording]".
- "You don't need to / you don't have to" at most once per script (the audit found it in 15/23).
- At most one grounding cue as primary, from the rotation list. Never feet/floor in v2.
- Last line = a concrete action or a settled statement. Never end on a question.

## 7. Small code changes for the CTO (not done here, by instruction)
1. **Hero rotation by day** in `pickReset`: if a block has a "hero B" (e.g. a new CSV value `is_hero=b` or a `hero_rank` column), use B on odd days of the year. Until then, the row-order workaround in §1(a) applies.
2. **Day-of-week gating** for Monday Dread (Sun 17:00–Mon 11:00). Needs a `days` column, e.g. `sun|mon`. Until then the track is untimed (no `time_blocks`).
3. **`QUICK_RESET_ID` → `just-need-a-reset`** once it is live. The 60-Second Reset stays in the library.
4. **Intent chips with 2+ tracks:** `trackForIntent` returns the first match. Change it to "first not done today" so second tracks actually get played from chips.
5. **Programs manifest** (`programs.json`: program → days → intro clip id + core track id + action text), reusing the existing challenge engine. Program intro rows in the CSV stay `draft` and have no tags, so they never route into Moment.
6. Explore display copy: the shelf titles in §1(d), retiring the "More resets" shelf in favour of a "New" pill, a 5-row cap with "See all", and rows instead of identical orbs.

## 7a. Script issues to fix in batch 2 (batch-1 audio stays as shipped)
Found in review of the batch-1 renders. Fix these in the batch-2 re-render or the next script pass; do not re-render batch 1 for them alone.
- **03 Between Back-to-Back Meetings: "Let your shoulders drop."** 5 of the existing 23 transcripts (`docs/reset-transcripts/`) already use a shoulders cue. With 03 that becomes 6 of 32, close to the ≤25% cue-rotation cap in §1(b), and the cue is a stock meditation move that the positioning steers away from. Keep "Unclench your jaw" and swap the shoulders line for a cue nothing else uses (e.g. "Look away from the screen for one breath").
- **07 When Your Head Has Too Many Tabs Open: "Put both hands flat on the desk… feel the surface under your palms."** Hands-on-desk collides with 02 (hands off keyboard onto desk) and 04 (palms on desk), so three of the eight batch-1 scripts share one cue. It also assumes a desk, which doesn't fit someone on a laptop sofa or a phone in a corridor. Replace it with a non-desk cue (e.g. "Pick up a pen", which also sets up the write-three-things step).
- **Batch-2 guard:** run the cue count across all live and review rows before rendering, and make sure no cue goes over 25%.

## 7b. Built (routing v2, 2026-10-11)
§7 items 1–4 and 6 are now in code: `hero_b` / `window` / `added` CSV columns; hero A/B by day-of-year parity with anti-repeat; Monday Dread windowed Sun 17:00–Mon 11:00 (Monday-morning hero, alt #1 otherwise); `QUICK_RESET_ID = just-need-a-reset` (60-Second Reset stays in Explore); chips and the mind guide prefer a not-played-today, not-last-played track within the matched situation; Explore shelves + "New" pill + Right now + Quick reset rows. Not built yet: programs (item 5) and Explore search/filters.

## 8. Founder decisions (defaults applied, change only if you disagree)
1. **Voice consistency.** The 23 existing tracks use one recorded voice, and the new ones will be Gemini TTS. **Default:** the v2 voice is **Callirrhoe** (see VOICE-SPEC.md); audition it against 3 existing tracks. If the mismatch is jarring, re-render the existing 23 later with the v2 voice from the existing transcripts (wording unchanged, only feet/floor cues swapped). That would also fix pace and end-silence. Until you approve that, the existing tracks stay untouched.
2. **60-Second Reset:** **default** is to keep it in the library, rename it "One-Minute Breather" (it is breath-led and ~90 s), and replace it as the quick-reset fallback with Just Need a Reset.
3. **Monday Dread on Sunday evening.** **Default:** yes, offered from Sun 17:00 alongside an 8 pm Sunday nudge (notification copy: "Sunday feeling? One minute for Monday.").

## 9. Batch 2 (scripted 2026-10-11, status `ready_to_render`)
All 12 remaining ranked resets (ranks 9–20) are scripted in `scripts/batch2/NN-id.md`. Every one is 122–139 words, with a calibrated mastered length of 61–68 s (hard max 80 s). The about_to_reply second track was already covered in batch 1 by Before You Hit Send, so it is not repeated here. The 7-Day Work Stress Reset is final in `scripts/batch2/program-01-work-stress-reset-7d-FINAL.md`, with one render-ready file per clip in `scripts/batch2/program-wsr/`.

**Grounding-cue registry (one primary cue per track, no reuse):**
| Cue | Used by |
|---|---|
| feet on floor / shoulders / breath / body contact / hands relax | existing 23 (retired for v2) |
| shoulder roll + one object + chair | 01 Just Need a Reset |
| hands off keyboard onto desk | 02 Before You Hit Send |
| unclench jaw (+ shoulders, flagged in §7a) | 03 Between Back-to-Back Meetings |
| cup warmth / palms on desk | 04 Before the Inbox Opens |
| heavy hands in bed | 05 Before Sleep, Park Tomorrow |
| farthest point away from screen | 06 When Everyone Wants It Now |
| palms flat on desk surface | 07 Too Many Tabs, Pick the One Thing |
| chair/bed takes your weight | 08 Monday Dread |
| **stand up, sit back down** | 09 Get the Afternoon Back |
| **three sounds around you** (commute-safe, eyes open) | 10 On the Way Home |
| **fingertips pressed together, release** | 11 Before a Presentation |
| **slow sip of water, notice the coolness** | 12 After a Tough Appraisal |
| **turn head slowly side to side** | 13 When You Keep Going Back and Forth |
| **rub palms together until warm** | 14 When They Haven't Replied Yet |
| **sit up taller, back long** | 15 When Your Manager Asks for More |
| **open hands, palms up** | 16 When You Feel Left Out or Overlooked |
| **roll wrists once each way** | 17 When Plans Change at the Last Minute |
| **smooth a frowning forehead** | 18 Before Your One-on-One |
| **turn screen brightness down a notch** | 19 Working Late Again |
| **arms out, fingers laced, push away** | 20 When You Compare Yourself |

**Status note:** `scripts/build-resets.js` only skips `draft`. A `ready_to_render` (or `review`) row pasted into `docs/track-intake-template.csv` is built as live and fails if its audio file is missing. Paste batch-2 rows into the template only after their FLACs are in `audio-source/resets/`. Two batch-2 rows link to each other in `related` (17 → 09, 20 → 16), so ship batch 2 as one set.
