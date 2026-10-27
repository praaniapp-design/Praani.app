# Full-fledged pass, 2026-10-15

Branch `preview/content-v2` only. Nothing was pushed to the live praani.app. No TTS requests were spent.

## What is built and visible now
| # | Feature | Where | Notes |
|---|---|---|---|
| 1 | Workday reminders | You → Reminders (`/reminders`) | Three suggested moments (before a meeting 10:45 am, mid-afternoon 3:30 pm, wind-down 9:30 pm), all off until the user turns them on. Time is stepped in 15 minutes, moment can be changed, Weekdays / Every day toggle. Older two-reminder installs keep their settings and gain the third. |
| 2 | "Your week" card | Home on Fri, Sat, Sun (after the first reset) and Progress | Built only from the on-device reset log: resets, days, minutes, how often the person said "Better", the mood most often chosen before a reset, and one next step. A trend against last week shows only when both weeks have 3+ answers. Under 2 resets it shows an honest "Not much to show yet". |
| 4 | Help and support | You → Help and support (`/support`) | Contact from `AppConfig.supportEmail`, 8-question plain-language FAQ, Clear data on this phone, Ask us to delete my account, link to helplines. |
| 5 | Privacy summary | You → Privacy (`/privacy-promise`) | Rewritten to match `data/legal/documents.ts` (tests compare the two). Adds "who can see it" and a link to the full policy. The policy's backed-up list was widened to match what really syncs; a legal reviewer should read it. |
| 6 | Share a reset | End of a free reset → "Share this reset"; link `https://praani.app/r/<id>` | Only free resets can be shared. A paid or unknown id shows "This reset is not available". Uses the system share sheet, or copies the link on web. |
| 7 | Error hook | `services/monitoring/errorHook.ts`, started in AppShell | Off switch: `EXPO_PUBLIC_ERROR_REPORTING=off`. Sends only install id, app version and a scrubbed message (emails, long numbers, tokens, URL queries removed), max 5 per session, through the existing `log-client-error` function. A vendor SDK can be plugged in later with `setErrorSink()`. No third-party key was invented. |

## What is gated (hidden until audio exists)
Item 3 is scripts, metadata and routing only. All 13 are `status=draft` rows in `docs/track-intake-template.csv`, so they are not in the app, not in Explore and not routable.

| Group | Reset ids | Pack (appears when ALL its new resets are live) |
|---|---|---|
| Commute | commute-reset (69 s) | none |
| Sleep wind-down | stop-replaying-the-day, write-tomorrows-first-task, the-last-screen-of-the-day | "Switching off at night" |
| Appraisal and deadline | before-you-share-your-self-review, after-you-read-your-rating, the-night-before-a-deadline | "Appraisal and deadline week" (also lists the six existing resets from `APPRAISAL-DEADLINE-PACK-QUEUE.md`) |
| Desk breaks | desk-eye-break, desk-posture-reset, desk-neck-release, desk-stand-and-walk-break | "Desk breaks" |
| Manager moments | after-a-tough-team-meeting, before-giving-feedback | "For managers" |

Scripts: `docs/content-v2/scripts/batch4/`. Generator: `docs/content-v2/_gen/gen_scripts_b4.py` (idempotent). Render order and release steps: `docs/content-v2/BATCH4-RENDER-QUEUE.md`. Pack definitions: `moment/content/packs.ts`. A test fails if any draft reset leaks into the app or a pack shows early.

Each script follows recognise, normalise, shift, practical step, forward action, in the locked voice spec. Estimated lengths are 45 to 69 s. Two deviations from the brief, both forced by the locks:
- Desk breaks are "30 second" in the brief but new resets have a 45 s floor, so they are written as about 45 to 48 s files.
- The commute reset is 69 s, not 2 minutes, because of the 90 s cap.
No new reset is free (free means hero, hero B or weekly window).

## What needs the push backend (not built)
Reminders on **native** are local notifications and need no server. On **web** a closed browser cannot be woken, so web reminders fire only while Praani is open or installed, otherwise they show as a card on Home. True closed-app web push needs:
1. A VAPID key pair and a stored push subscription per install (`save-push-subscription` exists).
2. A scheduled job (Supabase cron) that reads each install's reminder times, which today live only on the device. That would mean uploading reminder times, which changes the privacy text, so it is a deliberate decision, not a quiet change.
3. `send-web-push` calling with the reset id as the click target.

## What needs Bala or a person
- **Delete my account** is an email request today (support deletes by hand). A `delete-account` edge function (remove membership, claims, synced state; keep payment records the law requires) is the server task. Replace `buildDeleteRequestMailto` in `services/support/supportRequests.ts` when it exists.
- A person must confirm `support@praani.app` is monitored and who replies.
- Legal review of the edited privacy policy line and the in-app summary.
- Render and QA audio for the 13 scripts (after the yoga clips, one day of the Gemini cap).
- Native reminders need a real phone test (the notification plugin was added to `app.json`; a new native build is required).
- Share links need the live site to serve `/r/*` (the existing SPA fallback already does).

## Checks run
tsc clean; jest 86 suites, 682 tests pass (32 new: reminders, week card, packs/gating, support and privacy consistency, share link, error hook); copy lint; theme guard; resets check; web build; 390px scroll, overflow and banned-word check of every new screen; colour scan. Screenshots: `shots/fullfledged/`.
