# Praani: board readiness paper

Date: 15 Oct 2026 · Branch `preview/content-v2` (preview only; live praani.app untouched) · Prepared for the founder, Bala murugan.
Evidence: screenshots in `shots/board/` (390 px wide, fresh storage, preview build with billing switched off, so locked states are shown in the text and in `docs/FREE-VS-PAID-2026-10-15.md`). Every number below is read from the code or the build checks. Where something is not known, it says so.

## 1. What Praani is, in one paragraph
A companion for the workday for Indian corporate employees. Short guided resets, breathing, desk and morning/evening yoga, five short courses. Not meditation, not a chatbot. One plan for employees: ₹1,999 (50% off ₹3,999) with free wireless earbuds. Standard plan ₹3,999 for 12 months. One payment, no auto-renew.

## 2. The three tests
| Test | What the user sees | Evidence |
|---|---|---|
| **First 30 seconds: what is it, why is it worth it** | "One-minute resets for your workday. Guided help for stress, focus and switching off." One screen, name and mobile optional, one button, a skip link. | `shots/board/final-01-welcome-board-390.png` |
| **Next 60 minutes: a great first session** | Privacy promise, then "What's on your mind?" in three taps, a reset picked for the time of day, played with earbuds prompt, "Better / About the same", then a soft earbuds invite. Day 1 of a course plays the same way. No paywall before or during the first reset. | `final-02..11-*-board-390.png`, `final-19..24-*` |
| **Then exploring and finding the worth** | Resets list, five courses, Breathe, Yoga, Sounds, Walk, reminders, offline saves, Progress (streak, week/month/all time). Membership shows the earbuds and price first. | `01-home`, `02-yoga-hub`, `04-breathe`, `05-resets`, `07-courses`, `08-reminders`, `13-offline`, `final-25-progress-*`, `06-membership` |

## 3. Likely questions, by committee member

### 3.1 Yoga expert
**Q: Is the yoga safe and sequenced properly for desk workers?**
A: Sessions are short, built around the chair and the standing desk: neck, shoulders, wrists, spine, hips, eyes, stand, after lunch, end of day, plus morning, evening and night sessions. Every guided session carries a "Who should skip or adapt this" note (for example: skip head turns if turning makes you dizzy; never roll the head in full circles). Evidence: `11-guided-session-overview.png`.
**Q: Who designed the sequences and who reviewed them?**
A: Honest answer: written by Praani's product team and not yet reviewed by a certified yoga teacher. **Gap: a qualified yoga teacher review before launch.**
**Q: Pose imagery?**
A: 48 movements use typographic cards, some classes use pose art. **Gap: licence or commission for pose art is unresolved** (Bala's decision).
**Q: Does the voice match the movement?**
A: A single clock drives the on-screen step, the chime and the spoken cue, so pause, skip and back cannot drift them apart. A test checks every spoken cue fits inside its step (all pass). Detail: `docs/VOICE-AND-GUIDED-AUDIO-HANDBOOK.md`.
**Remaining gap: no guided (voiced) yoga session is released yet.** 54 of 161 clips are rendered; the rest wait on a daily limit (about 100 requests per day per Google project; resets about 12:30 PM IST). Until a session is fully voiced it is hidden, so users see the illustrated classes only (`02-yoga-hub.png`, 17 classes, one free).

### 3.2 Desk-wellness expert
**Q: Does it fit a real workday?**
A: Content is organised by workday moment: "Right now at work" (before a meeting, between meetings, after a hard call, end of day, on the way home), time-of-day picks on Home, one-minute resets, courses "Calm Before Meetings" and "Switch Off After Work". Evidence: `01-home.png`, `05-resets.png`.
**Q: How does it bring people back?**
A: Up to two reminders at user-set times tied to a workday moment (`08-reminders.png`). Browsers cannot wake a closed page, so on the web a reminder shows when the app is opened or running. **Gap: true background push needs the web-push backend wired; native apps not yet tested.**
**Q: Does it work with poor signal?**
A: Resets can be saved for offline play (`13-offline.png`).
**Q: Is there any outside content?**
A: No. All third-party video is switched off (master switch `data/externalVideo.ts`), including home doors, daily-flow steps and recommendations. Praani's own audio, breathing and classes only.

### 3.3 Mental-wellness / psychology expert
**Q: Is this a replacement for therapy? What about someone in crisis?**
A: No, and it says so. There is a Get help page and a safe line inside guided sessions ("Skip anything that doesn't feel right today"). Resets avoid diagnosis and medical claims. **Gap: a clinical psychologist should review the reset scripts and the help page wording before launch.**
**Q: What is the evidence it works?**
A: None claimed. No outcome statistics, reviews or testimonials are shown, because none exist yet. The only measure in the product is the user's own "Better / About the same" after a reset and a private mood summary on Progress. **Gap: a pilot with real employees is needed before any efficacy claim.**
**Q: Why breathing and not meditation?**
A: Positioning is practical and short: a reset for a workday moment. Breathing has spoken in/hold/out cues timed to the ring; seven of eight techniques speak today (Physiological sigh is waiting on two clips).
**Q: Does it nudge unhealthy use or streak anxiety?**
A: Progress shows a plain streak and week view with no penalties or guilt copy (`final-25-progress-board-390.png`).

### 3.4 ₹1,999 value
**Q: Is ₹1,999 worth it?**
A: What the employee gets, all visible before paying: free wireless earbuds (stated as worth ₹1,500), guided resets for each workday moment, five short courses, all breathing techniques, all yoga classes, offline saving, reminders. A taste of each is free first (see `docs/FREE-VS-PAID-2026-10-15.md`). One payment, no auto-renew, nothing to cancel. The plan is valid for the financial year; the full date sits in the terms only.
**Q: Where is the price shown and is it consistent?**
A: Membership screen: ₹1,999 with ₹3,999 struck through, "Corporate employee plan · 50% off", and "Not a corporate employee? ₹3,999 for 12 months from payment." (`06-membership.png`).
**Gaps / decisions:**
1. **"Worth ₹1,500" for the earbuds is unconfirmed.** Confirm with the supplier invoice or remove the figure.
2. Real purchase flow (Razorpay, mobile and work-email OTP) has not been tested end to end here, because no keys are on the preview box.
3. Billing is switched off in the preview. Flip `EXPO_PUBLIC_BILLING_DISABLED` to false at launch and re-test locked states with `?plan=free`.

### 3.5 Privacy
**Q: What does Praani keep and where?**
A: A dedicated page states what stays on the phone (answers to "What's on your mind?", plays, course progress, reminder times, offline saves) and what is shared (`09-privacy.png`). Mood data is private to the user.
**Q: Can an employer see anything?**
A: The product has no employer view. **Gap: the sentences "no employer view" and "does not share individual practice with employers" must be checked against the written privacy policy by someone accountable, and the policy still says "if you choose corporate membership" for collecting a work email.** Needs a decision and, ideally, a lawyer.
**Q: What about the earbuds claim form?**
A: It collects work email, mobile and delivery address. An open question is whether to derive the organisation from the work-email domain to drop a field (needs a server check).

### 3.6 Content quality
**Q: What is the content and who made it?**
A: 75 reset tracks pass the build check (23 original founder tracks untouched), plus five courses. New tracks are 45 to 75 seconds, never over 90. Voice is one consistent voice across resets, yoga and Breathe, mastered to one loudness. Detail in the handbook.
**Q: Has it all been listened to?**
A: Not all. **Gap: a human listen is still owed for the three newest resets (Joining in a Minute, After the Meeting Ends, Close the Laptop) and for the yoga sessions once voiced.**
**Q: Third-party content or licences?**
A: Videos from outside creators are off and the written-permission note is kept in `docs/TODO-THIRD-PARTY-VIDEO-PERMISSION.md`. Background sounds are bundled loops under an open licence (`assets/audio/sounds/LICENSE.md`). All references to other apps have been removed from the code, docs, routes and config. **Pose art licence remains open** (see 3.1).

## 4. Quality of the build
- Run before each push: type check, 75 test suites, copy lint (banned wording), theme guard, colour scan. Last run: all clean except the colour scan, which reports 16 small-text notes (18 before this work).
- Browser walk of 14 key screens plus the full first-day journey: 0 page errors, and a text scan found none of the banned words, no outside-app names and no "undefined"/"NaN".
- One theme across the app (dark forest and mint). Empty and error states: offline page, "Choose a modality" fallback, yoga hub shows classes only when no guided session is released, old video links land on a real screen.
- Not covered: native iOS and Android testing, screen-reader pass on a real device, end-to-end payment.

## 5. Honest remaining gaps (summary)
1. Guided yoga sessions are not released: 107 of 161 clips pending (daily limit; routine resumes from about 12:30 PM IST on 16 Oct; a second Google project would double speed). One Breathe technique (Physiological sigh) is still silent.
2. Yoga teacher, clinical psychologist and legal/privacy reviews not done.
3. Pose art licence/commission.
4. "Worth ₹1,500" earbuds claim unconfirmed.
5. Payment and OTP not tested end to end; billing off in preview.
6. Background reminders on web need the push backend.
7. No outcome evidence, by design, until a pilot exists.
8. Native app testing, and the move from expo-av to expo-audio.
9. The old git history of the branch may still contain removed names and video IDs; the current tree is clean (history is not rewritten without the founder's approval).

## 6. Decisions needed from Bala
1. Confirm or drop "Worth ₹1,500".
2. Pose art: license, commission or stay typographic.
3. Privacy wording and employer statements: who signs off.
4. Provide a second-project key to double voice throughput (optional).
5. Approve the three newest resets after listening.
6. Organisation field from work-email domain (yes/no).
7. Go-live: when billing is flipped on and the Cloudflare, Razorpay and Supabase setup is connected.
