# Praani publish audit, 22 December 2026

**Verdict: the web app is ready to publish after three owner decisions: the pose artwork licence, the corporate plan's end date, and a live payment test.** The app's own checks pass, apart from one audio check that already failed. The work is on branch `claude/publish-audit-2026-12`. Nothing has been deployed, and no audio file, script or track text was changed.

## Decisions only the owner can make

| Priority          | Decision                | Why                                                                                                                                                                                                   | Recommendation                                                                                                        |
| ----------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Before publishing | Pose artwork            | `scripts/download_pocketyoga_poses.py` copied 159 poses from pocketyoga.com into the app's pose folder. No licence or permission is in the repo. The origin of the other pose images is not recorded. | Get written permission, or replace the images. The class photos are separate files.                                   |
| Before publishing | Corporate plan end date | The plan ends on 31 March whatever the purchase date. Bought today, ₹1,999 covers about 99 days.                                                                                                      | Give 12 months from purchase. This changes `supabase/functions/_shared/capture.ts`, the legal pages and a deployment. |
| Before publishing | One real payment        | Razorpay, sign-in, delivery and receipts were not exercised against the live service.                                                                                                                 | Buy, get the receipt, claim earbuds, then refund, on a real phone.                                                    |
| Soon              | Early renewal           | `create-razorpay-order` refuses an order while a membership is active, so nobody can renew before it lapses.                                                                                          | Allow renewal in the last 30 days and add the time to the end.                                                        |
| Soon              | Sync consent            | "Sync my progress" is on by default and covers mood and habits.                                                                                                                                       | Ask a lawyer whether India's DPDP Act needs this to be opt-in.                                                        |
| Soon              | Public repository       | It exposes operations documents, including a mobile number in `docs/MAINTAINER-AGENT-DAILY.md` and the Supabase project reference.                                                                    | Make it private or remove those files. Check the AGPL-3.0 duties inherited from the original project first.           |
| Soon              | KIRAN helpline          | Reports say it merged into Tele-MANAS in 2024, though a government page still lists 1800-599-0019.                                                                                                    | Call the number. Remove it if it does not answer. Tele-MANAS is already listed first.                                 |
| Soon              | Delivery promise        | The app says "within 15 days"; the policy says dispatch within 10 business days.                                                                                                                      | Choose one promise and use it everywhere.                                                                             |

## Problems found and fixed

### Trust and privacy

- **Pricing:** the app said "for the year, about ₹5 a day" for a plan that can last 99 days. Membership and checkout now show the exact end date. The discount appears only when the term is close to a full year.
- **Sync switch:** turning sync off stopped daily totals but still uploaded mood, habits and journeys. It now stops all of them.
- **Clear all data:** it left check-ins, sleep log, parked thoughts and reminders on the phone. It now removes them, after a confirmation that names them.
- **History:** only the last 200 resets were kept, which cut long-term totals short. The limit is now 1,500.

### Navigation

- Help, legal, privacy and shared reset links were blocked by the welcome screen for new visitors. They now open directly.
- Nine screens had a Back button that did nothing when opened from a link. They now return Home.
- The class search field no longer loses focus while typing.
- About 35 pages have proper browser titles.

### Accessibility

- Selected, checked and expanded states were not reaching screen readers on the web. 46 controls were corrected.
- Automated WCAG A/AA violations went from 10 affected routes to none.
- Most small touch targets were enlarged. The check-in faces are still 30 to 35 px wide on a phone, but 82 px tall.

### Design and content

- Home now leads with "I need a minute" and today's session. The earbuds offer moved below the practices for people who have not joined.
- Fixed: the logo collision on Welcome, uneven tool cards on Home, sideways overflow on Sign in, blank gaps, and off-brand switches.
- Store and search descriptions, section text and error pages were rewritten in the product voice.

## What was added for subscribers

- **Your day**, on Home: three steps to start, reset and close the day. It follows the member's shift, including nights and weekends, and suggests a reset that has helped them before.
- **So far with Praani**, on the You page: real minutes, days, how often they felt better, and the reset that helps most, with a play button.
- **Add to my calendar**, in Reminders: a calendar file with repeating alerts that work when Praani is closed.

These use only data on the device. No numbers are invented, and new members see no empty statistics.

## What to build next

1. A rolling 12-month plan with early renewal. It is the strongest reason to buy at any time of year.
2. A monthly recap message, for members who agree to it.
3. The remaining yoga voices: 99 of 161 are still to be recorded.
4. A shorter pose library page. It is currently about 41,800 px tall.

## Test results

| Check                                                      | Result                                                                                                                              |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Unit tests                                                 | 933 passed                                                                                                                          |
| Browser tests, desktop and phone Chrome                    | 56 passed                                                                                                                           |
| Types, lint on changed files, copy, theme and static pages | Passed                                                                                                                              |
| Production build and size budget                           | Passed                                                                                                                              |
| Phone-size crawl of 55 pages                               | No page errors, no automated accessibility violations                                                                               |
| `check:resets` (audio)                                     | Failed before this work and left alone: "feeling-numb" peaks at -0.8 dBTP against a -1.5 limit, and generated files are out of date |

**Not tested:** the live site and backend, a real payment, Supabase function checks, iPhone and Android builds, Safari, and a visual review at desktop width.

**Dependencies:** `npm audit` reports 49 advisories in production dependencies, 6 of them critical. The critical ones are indirect packages. Whether any reach the shipped app has not been worked out.
