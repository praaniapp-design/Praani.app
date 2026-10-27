# Journey friction audit (2026-10-15)

Walked in the web build (390 px, billing on, `?plan=free`) with `scripts/shot-journey.mjs`, `shot-journey2.mjs`, `shot-offer.mjs`. Shots are in `shots/journey/` (`a-*` before fixes, `b-*` after).
Not walked live: Razorpay payment, mobile and work-email OTP (need real providers). The post-payment screen was walked with the built-in `?mode=previewPostPay` preview.

| Step | Friction found | Fix / status |
|---|---|---|
| 1. First open (`a-01-first-open`) | None. One screen, name and mobile optional, one primary button, a skip link. | Kept. |
| 2. Welcome | A privacy slide sits between the first button and the first reset (1 extra tap). It is short and honest. | Kept. Its text is now backed by a full page (You, Privacy). |
| 3. First reset (`a-04-step`, `a-08-first-reset-playing`) | Mood picker has dots ("step n of 3") and a Skip. Skip lands on Home where one Begin plays the time-right reset. Skip path = 4 taps to audio; picking a mood = 6. No wall anywhere. | Kept. No paywall before or during the first reset. |
| 4. After the reset (`a-09-outcome`, `a-10-after-better`) | Earbuds card said "Free Praani earbuds come with membership" (the earbuds only come with the work-email plan, so this over-promised). | Now: "Free wireless earbuds come with the work-email plan. Plus every reset and course. ₹1,999 until 31 March." Shown once, with "Not now". |
| 5. Why subscribe | Locked items said different things in different places. | One line everywhere: "Included with membership" with a lock; a tap opens the membership screen (no dead ends). |
| 6. Membership (`a-12-membership`, `b-03-membership`) | Headline was "Every reset, one payment." The offer people care about (earbuds) was last in the card. | Headline: "Free wireless earbuds with your work-email plan." The earbuds block is now first in the card, with "Ships after payment is confirmed." Price and validity wording unchanged. |
| 7. Details (`a-13-details`) | Four required fields before paying (name, mobile, organisation, work email) plus terms. Subtitle read "Organization details and mobile". | Kept: each is used (membership identity, eligibility). **Needs Bala:** organisation name could be derived from the work-email domain to drop one field; needs a server-side check. |
| 8. Payment | Not walkable here. | Unchanged. |
| 9. Confirmation (`a-14-postpay` vs `b-04-paid-confirm`) | A flat card with an invoice number, a button labelled "Billing address" (unclear), and "Enter the studio". Off-theme, and the earbuds were not mentioned. | Rebuilt: earbuds art, "Your free earbuds are next.", primary "Claim my free earbuds", quiet "Enter the studio, claim later", receipt as a small link. Membership-only buyers see "Membership is active." and Enter the studio. |
| 10. Claim (`niche/13-claim`) | The old path was confirmation, then a billing-address form, then a member page, then the claim form (4 screens). The claim form itself is one screen: work email, mobile OTP check, delivery address. | Confirmation now goes straight to the claim form (1 screen). The billing-address step is skipped on that path; the receipt is still available. Not-yet-joined screen reworded ("Join first, then claim"). |
| 11. Day 2 and daily return | Nothing brought people back. | Reminders (You, Reminders): up to two, user-set times, tied to a workday moment. Home shows the reminder as a card if it came due while the app was closed. Course row and "Right now at work" labels on Home. |
| Everywhere | A red "Membership status could not refresh" strip showed to guests on first run when the network failed. | Only shown to signed-in members. |

## Deferred
- Derive organisation from work email (needs Bala + server check).
- The claim form's email-OTP step could not be exercised without MSG91.
- Browsers cannot wake a closed page, so reminders fire while Praani is open or installed and running; otherwise the card shows on next open. True background pushes need the existing web-push backend wired to the user's reminder times.
