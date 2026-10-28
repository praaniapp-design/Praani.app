# After launch: what still needs doing (2026-10-28)

Owner key: **Agent** = the assistant does it. **Bala** = needs you (a phone, a payment, a person, or a decision).

| # | What | Why it matters | Owner |
|---|------|----------------|-------|
| 1 | Voice the last 5 resets | They show as "coming soon" until voiced | Agent (daily routine from 29 Oct, as voice quota resets) |
| 2 | Voice the 12 batch-4 scripts | More choice in each shelf | Agent (daily routine from 29 Oct) |
| 3 | Voice the 107 yoga clips | Yoga sessions stay text-only until then | Agent (daily routine from 29 Oct) |
| 4 | Switch the security policy (CSP) from "report only" to blocking | Stronger protection; only after a clean day of reports | Agent (check reports), Bala (say yes) |
| 5 | Test a reminder notification on a real phone | Headless browsers can't receive push | Bala (install the app on your phone, allow notifications) |
| 6 | One real paid claim with a real OTP | Proves SMS login, payment and receipt end to end | Bala (your phone and a real payment) |
| 7 | Legal review of the privacy notice and grievance contact | DPDP requires a named, reachable grievance contact | Bala (with a lawyer) |
| 8 | Native-speaker review of Hindi and Tamil text | Machine-drafted wording can feel off | Bala (find reviewers) |
| 9 | Listening tests with real users | Check pace, voice and length feel right | Bala (5 to 10 people) |
| 10 | Test on a low-end Android phone and split the app bundle | First load is heavy on cheap phones | Bala (the phone test), Agent (bundle split) |
| 11 | Add the health note to the older player screens | Same safety note on every player | Agent |
| 12 | Decide consent defaults (follow-up box is unticked by default) | Unticked is the DPDP-safe choice; changing it needs a decision | Bala (decide), Agent (apply) |
| 13 | Onboarding: OTP sign-in sends the phone without the install id first, so a new user may need a second SMS at Pay Now | Friction at payment; touches OTP logic, so not changed | Bala (approve a fix), Agent |
| 14 | Onboarding: OTP rate limits live in memory per server copy, so they are weak | Abuse and SMS cost risk; touches OTP logic | Bala (approve a fix), Agent |
| 15 | Onboarding: sign-up marks a lead "converted" before payment | Misleading count; the new `signed_up_not_paid` view uses payments instead | Bala (approve), Agent |
| 16 | Follow up unpaid sign-ups who ticked consent | Turn interest into subscriptions | Bala (run: `select * from signed_up_not_paid where followup_consent order by days_since_signup;` in Supabase SQL editor) |
| 17 | Type errors in `moment/content/tracks.generated.ts` (moods "angry", "numb" not in the mood list) | Build works, but the type check fails | Agent |
