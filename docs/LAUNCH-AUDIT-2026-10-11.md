# Praani — Pre-launch QA + Product Audit (11 Oct 2026)

**Branch:** `preview/reset-routing` @ `d422a1e` · **Auditor role:** senior QA lead + product analyst · **Scope:** audit only. No app code was changed.
**Evidence:** screenshots + scripts in `/workspace/praani-qa/audit-1011/` on the shared box (Playwright, axe-core, ffmpeg). Track-intake template: `docs/track-intake-template.csv`.

---

## 1. Executive summary (plain English, for the founder)

1. **The core works.** All 23 voice resets load, play, show the right length, and end on the "How do you feel now?" screen. The time-of-day hero is correct for morning, midday, afternoon, evening and night. There are no crashes, broken images or missing files.
2. **The biggest bug: resets don't count.** Finish a reset, open Progress, and it still says "0 day streak, 0 sessions". The screen tells people "Finish one Moment, your streak starts here", so this breaks a promise on the first day. Fix it before anyone pays.
3. **Old Listen audio is still inside the app.** Daily flow, Journey builder and the Home "Meditate" card still use 14 Listen "sessions". Many different titles ("After Slack", "Before 1:1", "Post-lunch") all play the same 2–3 Listen recordings from Listen's servers. Remove this before charging money. We would be mislabelling content and depending on someone else's licence.
4. **"What's on your mind?" sometimes gives the wrong time of day.** At 7 pm or 11 pm, 13 of the 94 possible answer paths recommend "Start Your Day With Clarity" or "Midday Reset". That's a small fix.
5. **Too many doors.** A first-timer sees four different "how are you feeling" features, three things called "reset", and two pages called "Explore". After 1 minute they would say "it's a wellness app with yoga and calm stuff", not "1-minute voice resets for my workday". Cut and rename. Don't add more.
6. **Audio needs one clean-up pass.** Every track stops dead with no silence at the end. One track is about 4 dB quieter than the rest. Five tracks peak slightly too hot for earbuds. The voice speaks fast (140–170 words a minute), and 17 of 23 tracks say "feel your feet on the floor". A script can fix loudness and padding in minutes. Pacing and phrasing are for future scripts.
7. **Phone data cost.** Installing the web app quietly downloads about 57 MB, because every image and every audio file is pre-cached. At 100 tracks this gets much worse. Stream audio and cache only what's played. Halve the audio file size, which speech doesn't need.
8. **Is it worth ₹1,999 + earbuds?** Not yet on content alone. Today it's 23 one-minute tracks, about 25 minutes in total. To earn the price, add **programs** (a 7-day course), **reminders at work moments**, **progress that means something**, a **privacy promise**, and an **earbuds moment** ("Put your Praani buds in"). For corporate buyers, an anonymous **HR dashboard** comes later.
9. **Courses: yes.** Start with one 7-day "Work Stress Reset" for launch, then add three more. Each day is 3–5 minutes in the same voice, and existing tracks are reused as anchors. They go under a "Programs" row in Explore and a "Day 3 of 7" card on Home, with no new tab. The app already has a working multi-day engine ("Your First Week").
10. **Adding tracks should be one step.** Today a new track touches 6–7 files. Move to: drop the WAV and fill one row in a sheet, and one script does the rest (normalise, encode, measure, tag, wire up).

---

## 2. Test run results

| Check | Result |
|---|---|
| TypeScript (`tsc --noEmit`) | ✅ 0 errors |
| Jest (61 suites / 487 tests) | ⚠️ 479 pass, **8 fail** (the known 3 suites). See §2.1 |
| Expo web `:8082` | ✅ running |
| Cloudflare quick tunnel | ❌ **could not connect**. Box egress to Cloudflare edge port 7844 times out (QUIC and HTTP/2). Restarted 3×. See report. |
| Playwright journeys at 390×844 and 360×740 | ✅ run. Findings below |
| All 23 tracks from Explore | ✅ 23/23 load, duration matches manifest ±0.1 s, end → outcome screen. Local start latency 0.36–0.69 s |
| Moment at 07:00 / 12:30 / 15:00 / 18:30 / 22:30 | ✅ correct heroes: Start Your Day / Midday Reset / Day Feels Heavy / End of the Day / The Day Is Over |
| What's on your mind: every mood (8) in the UI, plus all 94 mood→situation→need paths in code | ✅ no dead ends, all "strong" fit · ❌ time-of-day mismatch (H1) |
| Anti-repeat after reload | ✅ hero switches to "Next for you" |
| `/listen`, `/listen/player`, `/listen/track/x` | ✅ redirect to `/resets` |
| Unknown URL | ✅ "Page not found" + Return home |
| Console errors on Moment / Mind / Explore | ✅ none (warnings only) |
| Broken images, 4xx/5xx | ✅ none on 25 routes |
| Reduced motion | ✅ 50 running animations → 0 with `prefers-reduced-motion` |
| axe-core (9 key screens) | ⚠️ 4 issues (M10) |
| Production web export | 5.1 MB entry JS (1.2 MB gzip). Usable in 0.6 s locally, **3.3 s** on 4G + 4× CPU, **9.8 s** on slow 3G |
| Offline | ⚠️ not testable on the dev server (no service worker). The prod SW config pre-caches about 57 MB (H4) |
| Native iOS/Android, real earbuds, VoiceOver/TalkBack, payments | ❌ not tested (no device build, Razorpay off) |

### 2.1 The 8 known failing tests — do they matter for launch?
- **`membershipPromptSlice` (1) + `storeMigration` (1):** these are **stale tests**. The app now waits until the user has practised before showing the membership strip, and added a `deferredFirstCompletion` key. Update the tests. But there's a **real bug inside**: "practised" only counts *yoga* sessions (`redux/membershipPromptSlice.ts:180`). Someone who only uses resets never qualifies, so they never see the membership invite. This ties to B1.
- **`listenEssentials` (6):** these are stale tests for the **Listen essentials catalog** (`data/listen-essentials.json`, 14 items, expected 3). They don't matter by themselves, but they guard content that should be removed (B2). Delete the tests together with the catalog.
- **Verdict:** none are launch blockers as tests. A red suite hides new regressions, so get to green in week 1.

---

## 3. Bug list (severity-ranked)

### BLOCKER
**B1. Guided resets don't count anywhere: Progress, streak or the membership trigger.**
Repro: fresh guest → Moment → Begin → let it end → "Better" → Progress tab. It shows "0 day streak · 0 Sessions · 0m Practised" and still says "Finish one Moment — your streak starts here."
Cause: completions go to `praani.resets.v1` (`moment/state/resetStore.ts`), but Stats, streakEngine and `selectShowHomeStrip` never read it.
Fix: on `recordCompletion`, also dispatch to the redux session/streak store (or have Stats merge both sources). Count minutes and add mood before and after.

**B2. Listen leftovers are still reachable and mislabelled.**
`data/listen-essentials.json` / `catalog/essentials.json` hold 14 sessions with workplace titles ("essential-after-slack", "before-1on1", "post-lunch", "open-office"…). All of them point at **3 Listen CDN files** (`cdn.listen.app/...diana-165068/331076/1140976.mp3`).
They show up in Daily flow ("Meditate · Body scan · 3 min"), `/reset` stacks ("sleep audio", "Breathing reset"), Journey builder (+ Listen), and Home quick-start. Home's "Meditate · Guided sessions · 10+ min" card (`components/home/concepts/homeConceptData.ts:61`) routes to `ListenHome`, which redirects to the 1-minute resets, so the label is wrong.
Risks: titles that don't match the audio, a third-party CDN outage, and **licence terms for a paid app (verify before launch)**. `workbox-config.js` still caches listen.dev/listen.app.
Fix: remove essentials from all composers, or swap them for our own tracks. Retitle the Home card "Resets · 1 min".

### HIGH
**H1. "What's on your mind?" ignores time of day for time-titled tracks.**
At 19:00 and 23:00, 13/94 paths return **"Start Your Day With Clarity"** or **"Midday Reset Without Losing Momentum"** as *the* track (e.g. Overwhelmed → Too much on my plate → Get going). 74 path/time combinations offer them as an "or try" alt. In the UI: Overwhelmed → Too much → Calm at 20:10 offered "Start Your Day With Clarity".
Cause: `moment/logic/mindRoute.ts:35` gives only +0.5 for time fit and no penalty.
Fix: tag tracks `time_locked` and exclude them outside their window. The same applies to "End of the Day" before 15:00.

**H2. Audio keeps playing, invisible, after leaving Moment.**
Repro: Moment → Begin → tap the Home tab. The voice keeps playing with no mini-player or stop control. If it ends there, the outcome screen is never seen.
Files: `moment/components/reset/useResetPlayer.ts`, `ResetFlow.tsx` (the tab screen stays mounted).
Fix: either pause on blur (`useFocusEffect`) or add a global mini-player bar above the dock.

**H3. Native audio isn't launch-ready (untested on device).**
`staysActiveInBackground: true` is set, but there's no `ios.infoPlist.UIBackgroundModes: ['audio']` in `app.json`, so iOS will cut the voice when the screen locks. There are also no lock-screen/media-session controls and no interruption mode (calls, other apps).
`expo-av` is deprecated (console warning) and removed in SDK 55. Plan the move to `expo-audio`.

**H4. The PWA pre-caches about 57 MB on first visit.**
`workbox-config.js:124` `globPatterns` includes every `png` and `mp3` (694 files). Over Indian mobile data that's a silent ~57 MB download, and it grows by about 1 MB per new track.
Fix: pre-cache only the app shell plus the hero tracks. Use runtime CacheFirst for the other audio and lazy-load images.

**H5. Audio mastering is inconsistent.**
(See §6 table.) There's 0.0 s trailing silence on all 23, so they cut off abruptly, and only ~0.2 s of lead-in. `60-second-reset` is **−20.1 LUFS**; the rest are −15.6 to −17.8.
True peak is **above 0 dBTP** on 5 files (start-your-day +1.4, end-of-the-day +1.3, after-a-setback +0.7, the-day-is-over +0.7, midday +0.3), which risks distortion over Bluetooth AAC. Fix with the batch normalise script in §7.

**H6. Too many overlapping entry points. First-timers can't tell what the app is.**
Mood/mind flows: Home "What's on your mind?" card · Home "How are you today?" chips · "Detailed check-in" (`/checkin`, 6 steps) · "Clear your head" (`/clear-head`, its own 20+ situations incl. money/health/family) · `/mood-journey`.
"Reset" means three things: Moment voice resets · `/reset` "Choose your reset" stacks · "Breathing reset".
"Explore" means two things: `/resets` and `/explore` "Explore studio".
Home has about 15 cards (Today's plan, Your First Week, check-in, Yoga, Breathe, Meditate, Habits, Walk, Clear your head, Video library…).

### MEDIUM
- **M1.** Browser or Android hardware **back on Mind step 2/3 exits the whole flow** and loses the answers. Only the header "‹ Back" steps back (`moment/components/reset/MindFlow.tsx:62`).
- **M2.** The mood hints on the Moment card ("Overwhelmed · Worried · Drained") look tappable but only open step 1. Pre-select the mood so the "3 taps" promise holds.
- **M3.** "Okay, just need a reset" still asks "What's behind it?". It should go straight to the time hero or the 60-second reset.
- **M4.** "60-Second Reset" lasts **1:30**. Rename it or trim it. It hurts trust in all the other durations.
- **M5.** The forbidden word **"[banned wording]"** appears in user-facing copy: "Payment received — confirming with the [banned wording]…" (`constants/ProductCopy.ts:205`, `services/billing/kitCheckout.ts:204`). `copy:lint` passes, so it doesn't cover these files.
- **M6.** Copy bugs: You/Profile "Keep desk-day resets energy." (broken sentence). "free Praani earbuds (earbuds) — supports Soft Listening" is jargon. The Home tip "Today's plan supports your day — not a second catalogue… Walk stays on Home." reads like internal notes.
- **M7.** Welcome says "Move. Breathe. Find calm. — yoga, breath, resets, and sound". It never mentions work, one minute, or voice, and Home leads with yoga/workout photos ("Sunday Ease", "Workout video 25 min").
- **M8.** Routing concentration: "After a Setback" is the top pick for 11/94 paths. "After a Difficult Interaction" and "When You Feel Drained" win only 1 each. Re-balance the tags.
- **M9.** Web JS is 5.1 MB (budget gate at 5.2 MB). It takes 3.3 s on 4G and 9.8 s on slow 3G to become usable. Code-split Yoga/Video/Habits.
- **M10.** axe: `/membership` has 2 critical issues (radio cards missing `aria-checked`). `/mind` has `aria-label` on a role-less div (step dots). `/` has `role=img` without a label. `/stats` muted text contrast is 3.14:1 (`#85948e` on `#fffefc`, needs 4.5).
- **M11.** Three tag sources for one track: `manifest.json` mood/situation/need, `mind.ts` `MIND_TAGS`, and `resets.ts` `intents`. They can drift silently (see §7).

### LOW
- **L1.** Tap targets under 44 px: mood/check-in pills 40 px tall · Stats Week/Month/All time 34 px · Profile "Edit" 24×20 · "Open habit insights" 50×16.
- **L2.** Moment quick chips truncate titles ("When You Can't…", "After a Difficult I…").
- **L3.** At 360 px the eyebrow "FOR RIGHT NOW · ABOUT A MINUTE AND A HALF" wraps to two lines.
- **L4.** The italic accent always falls on the last word, so it lands on "*Is*" in "Leave Work Where It *Is*". Allow a per-title accent word.
- **L5.** The theme jumps light → dark → light → dark (Welcome, mood step, Home, Moment). Explore uses a white dock, Moment a dark one.
- **L6.** Console: "Selector unknown returned the root state" on /breathe and /yoga (extra re-renders). `transform-origin` invalid DOM prop on /habits. Deprecated `shadow*`/`pointerEvents` warnings.
- **L7.** Explore: identical orb on every row, no search or filter. This won't scale to 100 tracks.
- **L8.** Player has no transcript or captions (hearing access, noisy office), no 10-second rewind, no replay.

---

## 4. Test coverage gaps
- **No E2E for the core loop** (Moment → play → outcome → Progress). The existing e2e only covers onboarding, deep links, PWA and axe on Home. Add `e2e/reset-loop.spec.ts`. The scripts in `/workspace/praani-qa/audit-1011/j2,j6,j7.mjs` are a ready base. The trick is to hook `HTMLMediaElement.play` and seek to the end.
- **No test that a completed reset updates streak/stats** (would have caught B1).
- **No time-window test in `mindRoute.test.ts`** (would have caught H1). Add: "no morning/midday-titled track at ≥17:00".
- **No audio QA in CI:** add a script that fails if any track is outside −16 ±1 LUFS, true peak > −1 dBTP, or tail < 1 s.
- **No back-button / navigation-away tests** (M1, H2).
- **Coverage scope** (`collectCoverageFrom`) covers only redux + billing. The `moment/**` logic isn't measured.
- **Copy lint** misses `constants/ProductCopy.ts` and `services/billing/kitCheckout.ts` (M5).
- **Native:** no Detox/Maestro smoke test. Run at least one EAS dev build on a mid-range Android (e.g. 4 GB RAM) before launch.

---

## 5. Product value audit: is ₹1,999 + free earbuds convincing?

### 5.1 First 60 seconds ("easy understandability")
Observed path: Welcome (yoga/breath/resets/sound) → optional name + mobile → "How are you feeling right now?" → situation → need → one track. It reaches a real reset in about 40 seconds. **That part is good.** Then the user lands on a Home with about 15 cards.
- After 1 minute a first-timer could say: *"Calm and yoga app; it asked how I feel and played something."*
- They **can't** say: *"It gives me a 1-minute voice reset for whatever's happening at work, right now."* That sentence is the product. Put it on Welcome.
- Confusing labels: "Moment" (a tab name with no meaning yet), "Desk-day reset", "Soft Listening", "Today's plan supports your day — not a second catalogue", "Explore studio", "Clear your head" vs "What's on your mind", "Meditate" (it opens resets).
- Too many tabs/surfaces: the 5 tabs are fine. The problem is 20+ reachable features (Yoga, Video 270+, Habits, Daily flow, Journey builder, Walk, Breathe, Sounds, Check-in, Clear head, Mood journey…). For a ₹2,000 *work-reset* promise, hide most of these behind Explore.
- **Score today: 6/10 clarity.** It gets to 8/10 with: a Welcome rewrite, one mood door, Home trimmed to 4 blocks (Mind card · Today's reset · Program continue · Progress strip).

### 5.2 How the employee sees the price
- At ₹1,999 with free earbuds, many employees will think *"I'm buying earbuds and getting an app"*. The app has to feel indispensable in **week 1**, or renewal in year 2 (with no new earbuds) fails.
- Content today: 23 tracks × ~1 min ≈ **25 minutes of original audio**. That's thin for a year. Yoga, video and Sounds pad it out but aren't the differentiator.
- What convinces: *"There's a track for exactly my situation"* (the killer feature, scaled to 100+), *"it nudges me at the right moment"*, *"I can see it helping"* (before/after mood), *"it's private"*.

### 5.3 Gaps ranked (impact vs effort)
| # | Recommendation | Impact | Effort | Phase |
|---|---|---|---|---|
| 1 | **Make every reset count:** streak, minutes, "you felt better 7 of 9 times", mood before/after trend in Progress (fixes B1) | Very high | S | **1 (must)** |
| 2 | **Declutter + reposition:** Welcome = "1-minute voice resets for your workday"; one mood door; Home = 4 blocks; rename Moment's role ("Reset now"); hide Habits/Daily flow/Journey/Video/Clear-head/Check-in behind Explore | Very high | S–M | **1 (must)** |
| 3 | **Programs/courses:** launch with "7-Day Work Stress Reset" (§5.4) | High | M + recordings | **1 (one program)**, more in 2 |
| 4 | **Reminders at work moments:** local notifications at 10:30 / 13:45 / 16:00 / 18:30 (user picks), "Before your 3 pm meeting" later via calendar | High | M | **1 (local)** / 2 (calendar) |
| 5 | **Earbuds tie-in:** "Pair your Praani buds" onboarding step, "Put your buds in" pre-play cue, headphone-optimised mix, Welcome Kit claim status | High (justifies the bundle) | S | **1 (must)** |
| 6 | **Privacy promise:** one screen saying "Your answers stay on this phone. Your employer never sees what you pick." Already true: mind answers are local only (`resetStore.ts`) | High for corporate | S | **1 (must)** |
| 7 | **Remove Listen leftovers, lighter audio, stream instead of pre-cache** (B2, H4) | High (trust, data cost) | S | **1 (must)** |
| 8 | **HR dashboard (anonymous, aggregated ≥10 users):** adoption, resets per week, top situations, "felt better" rate | Very high for B2B sale/renewal | L | 2 |
| 9 | **Offline downloads** per program or track | Medium | M | 2 |
| 10 | **Hindi + Tamil voice** for the top 10 tracks | Medium–High (reach) | M (recordings) | 2 |
| 11 | **Sleep/wind-down stories** (8–12 min, extend "The Day Is Over") | Medium | M (recordings) | 2–3 |
| 12 | **Slack/Teams nudges** ("/praani reset") | Medium (B2B wow) | L | 3 |

Not recommended now: CBT/DBT chat (deferred, correctly). More yoga/video volume. Community features.

### 5.4 Courses plan
**Yes, add courses.** They turn one-off taps into a habit and justify a yearly price. The engine already exists: `data/wellnessChallenges.ts` (`first-week`, days → routes) powers "Your First Week" on Home.
- **Format:** 5–7 days, **3–5 min/day**, same voice. Each day: 20 s intro ("Day 3: the inbox") → 2–3 min guided core (an existing reset can be the core) → **one small action for today** → check-in "Better / Same". Unlock one day per calendar day, and allow catching up.
- **First 4 (in order):**
  1. **7-Day Work Stress Reset** (launch). Days: Notice the load → Too much to do → Everything urgent → Before you reply → Saying no → Can't switch off → Your reset plan. Reuses 5 existing tracks; needs ~7 short intros + 2 new cores.
  2. **Calm Before Meetings & Presentations** (5 days): before an important meeting, difficult conversation, self-doubt, after criticism, the debrief.
  3. **Switch Off After Work** (7 nights): end of day, the day is over, worried about a mistake, plus longer 5–8 min wind-downs (bridges into sleep).
  4. **Confidence at Work** (5 days): doubt yourself, criticised, setback, saying no, speaking up.
  5. *(Phase 2, B2B upsell)* **First 90 Days as a Manager**.
- **Where they sit (no clutter):** Explore gets a top row "**Programs**" (3–4 cards). Home shows a single "**Continue · Day 3 of 7**" card that replaces "Your First Week". Progress shows program completion. No new tab.

---

## 6. Audio QA

| Track | Dur | LUFS-I | True peak | Lead | Tail |
|---|---|---|---|---|---|
| 60-second-reset | 89.7 s (named "60-second") | **−20.1** | −4.2 | 0.0 | 0.0 |
| after-a-difficult-interaction | 86.5 | −17.7 | −1.4 | 0.29 | 0.0 |
| after-a-setback | 61.4 | −16.6 | **+0.7** | 0.21 | 0.0 |
| before-a-difficult-conversation | 82.1 | −15.7 | −0.8 | 0.25 | 0.0 |
| before-an-important-meeting | 74.0 | −16.5 | −0.6 | 0.25 | 0.0 |
| before-you-reply | 59.8 | −17.6 | −1.3 | 0.27 | 0.0 |
| end-of-the-day-leave-work-where-it-is | 70.9 | −16.4 | **+1.3** | 0.18 | 0.0 |
| midday-reset-without-losing-momentum | 74.2 | −16.6 | **+0.3** | 0.25 | 0.0 |
| saying-no-clearly | 69.6 | −15.8 | −1.3 | 0.26 | 0.0 |
| start-your-day-with-clarity | 82.6 | −16.9 | **+1.4** | 0.27 | 0.0 |
| the-day-is-over | 71.5 | −16.0 | **+0.7** | 0.25 | 0.0 |
| too-much-to-do | 71.1 | −16.3 | −0.6 | 0.20 | 0.0 |
| when-everything-feels-urgent | 64.9 | −16.5 | −1.5 | 0.0 | 0.0 |
| when-someone-upset-you | 62.1 | −16.3 | −0.9 | 0.24 | 0.0 |
| when-the-day-feels-heavy | 55.2 | −17.8 | −1.7 | 0.27 | 0.0 |
| when-you-cant-focus | 64.8 | −15.6 | −0.9 | 0.11 | 0.0 |
| when-you-cant-start | 60.6 | −17.2 | −1.5 | 0.22 | 0.0 |
| when-you-doubt-yourself | 70.1 | −15.6 | −0.3 | 0.20 | 0.0 |
| when-you-feel-criticised | 61.3 | −16.4 | −0.8 | 0.23 | 0.0 |
| when-you-feel-drained | 64.7 | −16.4 | −0.8 | 0.24 | 0.0 |
| when-you-need-to-make-a-difficult-decision | 73.0 | −16.8 | −0.9 | 0.26 | 0.0 |
| when-youre-waiting-for-an-answer | 59.9 | −15.9 | −1.1 | 0.23 | 0.0 |
| when-youre-worried-about-a-mistake | 67.8 | −16.2 | −1.5 | 0.0 | 0.0 |

- **Format:** all are MP3, 128 kbps, mono, 24 kHz, 0.9–1.4 MB each, **25 MB total**. 128 kbps is about 2× what speech needs.
- **Mobile data cost:** about 1 MB per play now. At 64 kbps it would be ~0.5 MB; AAC-HE 48 kbps ~0.4 MB.
- **No sample clipping** (sample peak −0.6 to −1.4 dBFS), but the inter-sample peaks above 0 dBTP will clip after Bluetooth re-encode.
- **Voice consistency:** median pitch is 162–189 Hz on all 23, the same voice throughout. ✅
- **Pacing:** about 140–170 words/min with pauses of ≤1 s. That's brisk for a calming voice. Target 110–130 wpm and leave 2–4 s of silence after each breathing instruction. The 60-Second Reset is the exception (~70 wpm with long pauses), and it feels like a different product.
- **Repetition:** "feel your feet on the floor" appears in **17/23** tracks. "You don't need to / you don't have to" in 15. "Pause right where you are" in 6. Build a rotating library of grounding cues: hands on the desk, three sounds you can hear, soften the jaw, look at the farthest point, feel the chair's support.

---

## 7. Voice & track pipeline plan

### 7.1 Today: adding one track touches 6–7 places
1. Convert WAV → `assets/audio/resets/<id>.mp3`
2. `assets/audio/resets/manifest.json`: title, duration, time_block, transcript first line, **mood/situation/need**
3. `moment/content/resets.ts`: `RESETS` row (time_blocks, **intents**, is_hero, related). Also `EXPLORE_GROUPS`, and `INTENT_CHIPS` / `CHIP_PRIORITY` if there's a new situation
4. `moment/content/resetAudio.ts`: one `require()` line (Metro needs literal paths)
5. `moment/content/mind.ts`: `MIND_TAGS` (**duplicate** of the manifest tags)
6. `docs/reset-transcripts/<id>.txt` (whisper transcript)
7. Tests: `routeReset.test.ts` hard-codes heroes and the chip count (17)

### 7.2 Target: one row in a sheet + one command
- **Single source:** `content/tracks.csv` (or a Google Sheet exported to CSV). Template: `docs/track-intake-template.csv`.
  Columns: `id,title,source_file,time_block,is_hero,moods,situations,needs,explore_group,related,program_day,language,voice,status,notes`
- **`npm run tracks:build`** (to build):
  1. validate the CSV (known tag ids, unique ids, hero per block, title exact)
  2. master each WAV: trim, add **0.6 s head / 1.5 s tail** of silence + 0.3 s fade, `loudnorm` to **−16 LUFS integrated, −1.5 dBTP, LRA ≤ 7**, mono 44.1 kHz
  3. encode **AAC-LC `.m4a` 64 kbps mono**, or MP3 64 kbps CBR if one format must play everywhere
  4. measure duration, optionally transcribe (faster-whisper) into `docs/reset-transcripts/`
  5. write `manifest.json` + **generated** `resetAudio.generated.ts` (the require map)
  6. `resets.ts`, `mind.ts` and `EXPLORE_GROUPS` read from the manifest. No hand-kept duplicates.
  7. CI test validates schema + audio QA thresholds instead of hard-coded counts
- **Founder checklist per track:** ☐ WAV, 44.1/48 kHz, quiet room, no music · ☐ exact title · ☐ the one-line situation it solves · ☐ time of day (or anytime) · ☐ hero? · ☐ moods / situations / needs from the dropdowns · ☐ status `ready`. Then send the WAV with the row; the script does the rest.

### 7.3 Hosting at 100+ tracks
- At 64 kbps, 100 × ~70 s ≈ **55 MB** (at today's 128 kbps ≈ 110 MB). Bundling all of it into the native app makes the store download heavy.
- **Recommendation:** bundle about 15 "core" tracks (5 heroes + 60-second + the 9 most-chosen) so the app works offline from install. Host the rest on **Cloudflare R2 + CDN**, which fits the existing Cloudflare stack. Cache on first play (CacheFirst) and offer "Download program for offline". On web, don't pre-cache audio at all (H4).
- Membership gating for remote audio: start with unguessable paths plus a manifest served to signed-in users. Use signed URLs later if leakage matters.

---

## 8. Two-week action plan

### Week 1: launch-critical fixes (I can build all of these)
| Day | Work |
|---|---|
| 1 | B1: resets feed streak/Progress/membership trigger + e2e reset-loop test · fix the 8 stale tests |
| 2 | H1 time-lock routing + test · M1 back button · M2 mood hint pre-select · M3 "Okay" shortcut · M4 rename/trim 60-Second |
| 3 | H2 pause-on-leave or mini-player · H3 `UIBackgroundModes` audio + interruption mode (expo-audio migration plan) |
| 4 | H5 batch re-master all 23 (−16 LUFS, padding, 64 kbps) · H4 slim service-worker pre-cache · audio QA CI check |
| 5 | M5/M6 copy fixes · M10 a11y fixes · L1 tap targets · B2 remove Listen essentials (**needs your OK**) |

### Week 2: value for ₹1,999 (I build, you record and decide)
| Day | Work |
|---|---|
| 6 | `tracks.csv` → `tracks:build` pipeline + generated require map (one-place track adds) |
| 7 | Declutter: Welcome rewrite, Home = 4 blocks, one mood door, rename "Explore studio"/"Reset" stacks (**needs your sign-off on what to hide**) |
| 8 | Programs scaffold: Explore "Programs" row, "Day N of 7" Home card, day player (uses the existing challenge engine) |
| 9 | Local work-moment reminders (user picks times) · privacy promise screen · "Pair your Praani buds" step + pre-play cue |
| 10 | Progress v2 (felt-better rate, mood trend) · Explore search/filter by situation · native EAS dev build smoke test (**needs EAS creds**) |

### Only the founder can provide
- **Decisions:** (a) who pays: employee personally, or the employer from its wellness budget (this changes what we build: habit features vs HR dashboard); (b) approval to remove the Listen essentials and hide Habits/Daily flow/Journey/Video/Clear-head/Check-in from Home; (c) whether to rename "60-Second Reset" or trim it to 60 s; (d) the Welcome one-liner; (e) the first program choice (recommended: 7-Day Work Stress Reset).
- **Recordings:** program 1 (about 7 × 20-second intros + 2 new 2–3 min cores); second tracks for the weak situations (urgent, decision, waiting, can't focus, about to reply, say no); a general "just need a reset" track; future scripts paced at 110–130 wpm with varied grounding cues. Re-recording isn't needed for padding or loudness; the script handles that.
- **Credentials/accounts:** Razorpay live keys; Expo/EAS + Apple Developer + Google Play; Cloudflare R2/Pages token for audio hosting and a stable preview URL; Supabase production access.
- **Earbuds:** model, pairing name, Welcome Kit claim and shipping process, the photo/name for a "Pair your Praani buds" screen.
- **Legal/trust:** privacy policy wording ("employer never sees individual data"), confirmation of any third-party content licences, a pilot company for the HR dashboard.
- **Languages:** whether to do Hindi/Tamil, and the voice (TTS or a human voice artist).
