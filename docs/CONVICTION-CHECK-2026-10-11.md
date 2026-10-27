# Conviction check — 11 Oct 2026

## Final pass (23:55 IST): a brand-new corporate employee on fresh storage

Setup: 6 full runs. Viewports 390×844 and 360×740, each at Tue 09:30, Wed 15:00 and Thu 21:30.
Each run goes: cold start → Welcome → privacy → mood → situation → need → first reset (with the music bed) → Better → earbuds moment → See membership → back → reload `/` → Home → What's on your mind → Explore → program Day 1 (intro → reset → action → done) → Home → Progress → Sounds → You → next day (Home, program, Moment).
Script: `scripts/shot-final-journey.mjs`. Shots: `shots/final-NN-<step>-<day>-<width>.png` (186 files).
Results: 0 page errors. The scan of every screen's text found no meditation, Listen, [banned wording], [banned wording], undefined or NaN.

Scores are out of 10 for Clarity / Premium / Conviction.

| # | Step | Shot | Clarity | Premium | Conviction |
|---|---|---|---|---|---|
| 01 | Welcome | `final-01-welcome-*` | 9 | 9 | 8 |
| 02 | Welcome form: fields, then "Start my first reset" | `final-02-welcome-gate-*` | 9 | 8 | 7 |
| 03 | Privacy promise | `final-03-privacy-promise-*` | 9 | 8 | 8 |
| 04–07 | Mind flow: mood → situation → need → pick | `final-04..07-*` | 9 | 9 | 8 |
| 08 | Reset playing (bed music, "Best with earbuds in") | `final-08-reset-playing-*` | 9 | 9 | 8 |
| 09–10 | Outcome → "Good. Back to what matters." + soft earbuds invite | `final-09/10-*` | 9 | 9 | 9 |
| 11 | Earbuds moment | `final-11-earbuds-moment-*` | 9 | 9 | 9 |
| 12 | Membership: value stack, earbuds, ₹5.5 a day, Corporate vs Public | `final-12-membership*` | 9 | 8 | 9 |
| 13–14 | Back / reload `/` → Home (no longer reopens membership) | `final-13/14-*` | 9 | 8 | 9 |
| 15–16 | Home → What's on your mind | `final-15/16-*` | 9 | 9 | 8 |
| 17–18 | Explore: Programs → Right now → shelves | `final-17/18-*` | 9 | 9 | 8 |
| 19–23 | Program Day 1: intro audio → reset → action → day done | `final-19..23-*` | 9 | 9 | 8 |
| 24 | Home after Day 1 ("Tomorrow: …") | `final-24-*` | 9 | 8 | 9 |
| 25 | Progress | `final-25-progress-*` | 8 | 7 | 7 |
| 26 | Sounds (new dark tile grid, no stock photos) | `final-26-sounds-*` | 8 | 8 | 6 |
| 27 | You (membership, music bed, privacy, credit) | `final-27-you-*` | 8 | 7 | 8 |
| 28–30 | Returning user, day 2: new hero, Day 2 open | `final-28..30-*` | 9 | 8 | 9 |

**Average:** clarity 8.8 · premium 8.4 · conviction 8.2.

### Fixes made in the final pass
1. **Reload of `/` after `/membership` reopened membership.** A stale shared-link marker in session storage was never cleared. Membership and `/join` now clear it when they open.
2. **Back from membership after the first reset showed the pick screen again** (a loop). The mind flow now ignores browser history when another screen is on top. Once a reset has reached "Better", backing out goes Home.
3. **Home "Today's movement" was cut off.** It is now fully visible at 360×740 as well as 390×844:
   - compact tiles (icon + label) with tighter hero, mind and program cards;
   - the proof line moved inside the hero card, next to Begin;
   - on short screens the program card drops its sub-line;
   - the extra membership strip is gone (the header earbuds badge and the post-reset invite cover it).
4. **Sounds tab:** the flat list with stock yoga photos is now a premium dark tile grid with abstract art per loop. Subline: "Loops to play under your work: focus, calm, sleep." Audio is unchanged.
5. **Welcome form:** fields now come before the button, and "Start" became "Start my first reset".
6. **Duplicate duration:** the reason line no longer repeats it ("· 67 sec" next to "Begin 1:07").
7. **Progress:**
   - The Habits block is hidden until the user has a habit (new users never see "No habits yet").
   - The Insights link is vertically aligned with its section label.
   - The mood empty state now points to What's on your mind, not the removed check-in.
8. **Membership headline:** "one‑minute" uses a non-breaking hyphen, so it no longer splits as "one- / minute" at 360.
9. **You subtitle:** "Membership, listening and privacy."
10. **Lint:** removed unused chip state and imports in ResetFlow and three other files.
11. **QA hook:** the `?at=` / `?day=` pin now survives the welcome URL replace. This is screenshot-only.

### Remaining gaps (honest)
- **Earbuds visual:** it is an SVG illustration, not a photographic product render.
- **Kit status:** "Delivered" depends on the backend claim status.
- **Programs (updated 2026-10-15):** all four original programs are released (Work Stress Reset 7 days, Calm Before Meetings 5, Switch Off After Work 5, Confidence at Work 7), each with voiced intros and completion clips. A fifth, Focus and Start (5 days), is built from existing resets and has text intros only (no intro audio yet).
- **QA clock vs Progress:** Progress counts sessions by the real device date, while the QA runs pin Moment and Home to Tue/Wed/Thu. So in the screenshots the Progress streak and day dots can disagree with the pinned day. Real users are unaffected.
- **Sounds sells little:** it has no reset or earbuds framing (conviction 6). A "Play under a reset" link would help.
- **Duplicate earbuds message:** after the first reset, the soft invite card sits under the earbuds modal, so the message shows twice in a row (once as the modal, then the card behind it). Acceptable, but could be quieter.
- **Lint baseline:** pre-existing prettier and lint debt remains in older screens; it was not touched.

---

## Earlier pass (22:30 IST, 1–5 scale)


**Question:** after the first minute, does a corporate employee feel that ₹1,999 a year is an easy yes?
**What decides it:** (1) the app helps right away, (2) free Praani earbuds (Welcome Kit, free Praani earbuds).
**Rules kept:** no fake reviews, testimonials or invented stats. Proof chips only use the user's own on-device history. The words [banned wording] and [banned wording] appear nowhere a user can see them. When billing is off, the path stays honest ("Checkout opens when payment is live"), so there is no checkout button that goes nowhere.

Scores run 1–5 on three axes: **Clarity** (do I know what this is and what to do?), **Premium** (does it feel crafted?), **Conviction** (does it move me toward yes?). Viewports: 390×844 and 360×740. Every screenshot is in `shots/`; the 360 versions end in `-360`.

## First-time flow, screen by screen

| # | Screen | Shot | Clarity | Premium | Conviction | Notes / fixes applied |
|---|---|---|---|---|---|---|
| 1 | Cold start → Welcome | `welcome-v2.png` (before: `preview-welcome-start-gate.png`) | 5 | 5 | 4 | Headline is now **"One-minute resets for your workday."** with the sub "Voice-guided help for stress, focus and switching off — made for people at work." The old yoga/meditation line is gone. No flat splash card. |
| 2 | Onboarding → privacy promise | `privacy.png` | 5 | 4 | 4 | "What you share stays on your phone. Your company never sees your answers." This is true today because storage is local only. The same promise is a row in the You tab. |
| 3 | Onboarding → "Your Praani buds" (corporate members only) | via `?buds=1` | 4 | 4 | 4 | Pairing steps with the earbuds illustration. Non-members skip it. |
| 4 | First Home | `home-first-run.png` (before: `mind-home.png`) | 5 | 4 | 4 | Before any scrolling: greeting, a time-aware line, **one** reset with the reason it was picked ("Praani picked this for your 10 am"), and What's on your mind. The catalogue never comes first. |
| 5 | Playing | `reset-playing-bed.png` | 5 | 5 | 4 | "Best with earbuds in" shows for the first 3 plays only (members see "Put your Praani buds in"). The music bed starts 1 s before the voice. |
| 6 | Outcome → "Good. Back to what matters." + soft invite | `post-reset-invite.png` | 5 | 5 | 5 | A proof chip built from real data ("1 reset done · 1 min"). Non-members see one quiet card: every reset, the 7-day course and *free Praani earbuds* free Praani earbuds, then ₹1,999 a year. |
| 7 | Earbuds moment (once, ~1.6 s after "Better") | `earbuds-moment.png` | 5 | 5 | 5 | Shown right after the first good outcome: "Corporate membership includes free Praani earbuds." Free Praani earbuds, yours to keep, about ₹5.5 a day. "Not now" is the same size as the CTA, so it isn't hidden. |
| 8 | Membership / paywall | `paywall.png`, `paywall-full.png` | 5 | 4 | 5 | Value stack: **44** one-minute workplace resets (live count from the manifest) and growing, the 7-Day Work Stress Reset, What's on your mind, progress and mood insights, private by design, and a FREE earbuds panel free Praani earbuds. Price shows as ₹1,999/yr ≈ ₹5.5 a day, compared with Public at ₹3,999. |
| 9 | Home after a few days | `home-v2.png` | 5 | 4 | 5 | Proof chips: "You felt better after 4 of 5 resets", "4 days in a row". The "Day 2 of 7 · Work Stress Reset" card has segment progress. Non-members see a "Free earbuds" badge in the header. |
| 10 | Explore | `explore-programs.png` | 5 | 5 | 4 | Programs cards lead, then "Right now (Picked for your 10 am)". Library depth sits behind "See all". Rows show a one-line situation, not raw titles. |
| 11 | Program day | `program-day.png` | 5 | 5 | 4 | The intro **audio now auto-plays** (batch 2), then the core reset, an action card and day done. The next day unlocks on the next calendar day. |
| 12 | You | `you-v2.png` | 4 | 4 | 4 | Membership card (members see kit status: Claim your free earbuds / On its way / Delivered). The Background music toggle has 50/75/100 %. Privacy row and the credit line are here too. |

**Overall:** a first-time user reaches a finished reset and a "that was for me" moment within about 60–90 s of cold start. The earbuds offer arrives as a reward right after it, not as a gate.

## Fixes applied during this check
- Header: the tagline and streak arc are hidden when the earbuds badge shows. At 360 the flame pill is hidden too, so nothing collides with the wordmark.
- Home hero at 360: the eyebrow shortens to "Picked for your 10 am" and the duplicate "· 70 sec" is dropped (the Begin pill already shows 1:10).
- Movement tiles: sub-labels shortened so they no longer truncate at 360.
- Value stack: the reset count is the exact live number (44), not a rounded "30+".
- First-run earbuds moment is now triggered by the first reset's "Better" outcome. Before this it only fired from old Moment sessions or was deferred to Home.
- The old `/checkin` route now redirects to What's on your mind (single mood entry). Old check-in data is untouched.

## Still open (honest)
- The earbuds visual is an SVG illustration, not a photographic product render. Swap in a real render when one exists.
- Kit status "Delivered" depends on the backend claim status. It is shown as a placeholder until fulfilment updates it.
- Programs: all released as of 2026-10-15. Open item: Focus and Start has no voiced intros yet (the text intro carries each day).
- Web QA: after visiting `/membership`, a hard reload to `/` reopens KitJoin. This was seen in Playwright only, it is not caused by this work, and it is worth checking.

## Update 2026-10-15 (after the content audit)
- Free vs paid is now enforced in code for Moment (`moment/logic/access.ts`): 12 free resets (the five time-slot heroes A and B, Monday Dread, Just Need a Reset), the reset "What's on your mind?" picks first, and Days 1–2 of the Work Stress Reset. The other 32 resets, the picker alternatives and all other program days are membership.
- If the plan is unknown (paywall off, or entitlements not fetched this session) nothing is locked.
- Membership screen counts are derived from the same rules.
- "60-Second Reset" is now "A Short Reset" (audio unchanged, 1:31).
- Desk yoga is curated (20 minutes or less, no off-brand items, one placement per video); "HR Approved" and "Praani Stretch" labels are gone.
- Price copy: ₹3,999 for 12 months from payment; ₹1,999 with a work email until 31 March. No per-day figure is shown.
