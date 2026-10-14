# Traction / UX journey review (15 Oct 2026)

No metrics are invented here. "Expected effect" is design reasoning, to be checked with real usage.

## Implemented

| Change | Why | Expected effect |
|---|---|---|
| **Home: the pick is the headline** (variant B), with one full-width mint Begin | The old Home had five competing blocks; the main action was a small button inside a light card | Faster first tap; the "one confident pick + reason" rule is visible in 3 seconds |
| **Home: the course row appears only after the first reset**, then shows "Day N of 7 · Course" with the next action | An invite before any reset is noise; after a reset it's the natural next step and the return hook | More course starts from Home; day N is visible every visit (next-day pull) |
| **Home: "What's on your mind?" stays the first quiet row under the pick** | It's the killer feature, but the time pick should still lead | One tap into the 3-step guide from Home, without competing with Begin |
| **Player: Back 10s + labelled Play/Pause + progress** | Only a "Pause" pill before; nothing for "I missed that line" | Fewer abandoned resets after an interruption at a desk |
| **Earbuds moment after the first reset: one title + one line** ("Free Praani earbuds come with membership." / "₹1,999 a year. Every reset and course included.") | The previous paragraph repeated price, per-day maths and course names | Conviction lands right after value is felt, without a wall of text |
| **Membership: price first, 3 benefits + kit, terms visible before paying** | People asked "does it renew?" and "when do earbuds come?" | Fewer hesitations at checkout; no surprise renewals (it's one-time) |
| **Progress empty state: dark card, one line, mint "Open Moment"** | Dead-end risk: a new user saw a light card with a long instruction | Empty state now leads straight to the first reset |
| **Sounds / Profile: removed eyebrows and explainer lines** | Repeated information | Calmer screens; the primary action is obvious |

## Reviewed, kept as is

- **Membership timing:** shown once, after the first finished reset ("that was for me" → earbuds moment). Right moment; not before value.
- **Course structure:** Day intro → reset → one action → "How do you feel?" → "Day N done. Tomorrow: X. It opens in the morning." This already gives a completion moment plus a next-day pull. Day locks prevent binge-and-forget.
- **Time-of-day placement:** Home and Moment heroes come from `routeReset` by time slot, alternating by day, and avoid repeats on the same day. Monday Dread only from Sun 17:00 to Mon 11:00. Correct.

## Recommended next (not yet built)

1. **Merge Welcome "Continue" and the name/mobile gate into one screen.** The two taps to reach the first reset add a step before any value.
2. **Show a "Day 2 opens tomorrow morning" line on the outcome screen of a course day,** in addition to the day-done screen.
3. ~~Evening Home~~: **built**: after 17:00, an open course day not yet done today becomes the focal pick (`courseFocal` in `screens/Home/HomeScreen.tsx`); the time hero moves to the quiet list.
