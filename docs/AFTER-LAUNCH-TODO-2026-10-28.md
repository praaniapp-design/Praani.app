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
| 13 | Second SMS at Pay Now: FIXED on preview (server verify with install id first, then sign-in on that proof; the used code is never sent again). Live after the next go-live | Server already deployed and works with the live app | Agent (done), Bala (say go live) |
| 14 | Sign-in limits: FIXED and live (stored in the database: per phone 5 per 10 min and 10 per day, per network, per install; message says when to try again). Note: wrong SMS codes are rejected by the MSG91 widget itself, and SMS sends are limited by MSG91, not by us | Done | Agent (done) |
| 15 | Lead "converted" before payment: FIXED and live (set only when a captured payment exists, synced every 5 minutes; the one wrong mark was reset) | Done | Agent (done) |
| 16 | Follow up unpaid sign-ups who ticked consent | Turn interest into subscriptions | Bala (run: `select * from signed_up_not_paid where followup_consent order by days_since_signup;` in Supabase SQL editor) |
| 17 | Type errors in `tracks.generated.ts`: FIXED on preview (angry and numb added as moods; not shown in the mood picker until they have situation paths) | Done | Agent (done) |
| 18 | Real-phone test of the new sign-in: new number, SMS code, Pay Now with no second SMS | Needs a real phone and SMS; checked on the server side only | Bala |
| 19 | Show angry and numb in the mood picker once their tracks have situation tags | More ways in | Agent |

## Work email (2026-10-28)
Email OTP for work email is off (`EXPO_PUBLIC_WORK_EMAIL_VERIFY` unset = off; server `WORK_EMAIL_VERIFY` unset = off). Personal and disposable domains are blocked in the app and on the server; a declaration (time + version) is saved instead.

| # | What | Owner |
|---|------|-------|
| 20 | DNS: delete the duplicate DKIM TXT at `resend._domainkey.praani.app` (two different keys exist; keep only the one Resend shows) | Bala (Cloudflare DNS) |
| 21 | DNS: add an SPF TXT at the root `praani.app` (e.g. `v=spf1 include:amazonses.com ~all`, plus any other sender you use) | Bala |
| 22 | DNS: add MX for `praani.app` so replies to `claims@praani.app` can be received (Cloudflare Email Routing is free) | Bala |
| 23 | DNS: DMARC is `p=quarantine` with reports to a third-party address; set `rua` to an inbox you read, and keep `p=none` until DKIM passes | Bala |
| 24 | Turn email verification back on once DNS passes (set both flags to `true`) | Agent |
