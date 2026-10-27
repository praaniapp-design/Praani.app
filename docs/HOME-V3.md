# Home v3 (2026-10-27)

Owner feedback: Home looked basic, Breathe / Yoga / Walk were hidden as outline pills, and Home did not say what Praani is.

What Home is now (screens/Home/HomeScreen.tsx, components/home/v3/*, moment/components/MomentRail.tsx):

1. Header, then a greeting with one plain line: "Mental wellness for your workday."
2. Hero card: time-of-day chip, the pick, why, a single mint Begin, and "What's on your mind?" folded in as the second door.
3. Your practices: Breathe, Yoga, Walk as three tappable cards with their own illustration, a one-line benefit and a real duration. Yoga carries the time-matched desk / morning / evening session as a one-tap Start (the old Move card; hidden until a session is released).
4. Right now at work: the six workday moments as a snapping row (a grid on wide screens), each with a glyph, lock states kept.
5. Your week (only once there is a reset in the local log) and the 7-day course card.

Rules kept: Evergreen Night tokens only, Fraunces headings, no prices on earbuds, no outside video, no invented numbers (the week strip reads the on-device reset log only).

QA: `scripts/shot-home-v2.mjs` (STATE=fresh|active, W/H/AT, `QS=&voiceqa=1` to show the Yoga session strip). Screens in shots/home-v2/.
The old A/C/D variants (`?home=`) were removed; B (editorial pick) was the winner and is the base of v3.
