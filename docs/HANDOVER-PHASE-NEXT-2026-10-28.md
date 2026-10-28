# Handover: next-phase build (Moment Button → Year recap), 28 Oct 2026

Source plan: Page "Praani: what to build next (50-user teardown)". Branch `preview/content-v2`. **Not deployed to production.**
Payments (Razorpay) and OTP (member-auth) were not touched. Evergreen Night tokens and Fraunces only.

## Where the code lives
All new feature code is in `moment/next/`:

| Area | Files |
|---|---|
| Content | `content/scripts.ts` (all voice scripts), `momentNow.ts`, `meeting.ts`, `desk.ts`, `pranayama.ts`, `lifeStage.ts`, `languages.ts`, `gifts.ts`, `nextVoiceAudio.ts` (generated) |
| Logic (pure, tested) | `logic/bookends.ts`, `park.ts`, `recap.ts`, `desk.ts`, `smartNudge.ts` |
| Local state | `state/nextStore.ts` (AsyncStorage/localStorage only; "only you see this") |
| UI | `components/GuidedVoice.tsx` (one player: audio, or paced text fallback), `MomentNowFlow.tsx`, `HomeNext.tsx`, `ui.tsx`, `useDeskTimer.ts`, `RenewalGiftCard.tsx` |
| Screens | `screens/MomentNowScreen`, `BookendScreen`, `DeskBodyScreen`, `ParkThoughtScreen`, `MeetingCoachScreen`, `RecapScreen`, `PranayamaScreen`, `LifeTracksScreen`, `VoiceLanguageScreen` |
| Backend | `supabase/functions/park-thought` (deployed, verify_jwt=false), client `services/park/parkThought.ts` |
| Voice | `scripts/build_next_voice.py`, clips in `assets/audio/next/`, queue `docs/NEXT-VOICE-QUEUE.md` |
| QA | `__tests__/nextPhase.test.ts`, `scripts/shot-phase-next.mjs` → `shots/phase-next/` |

Routes (deep links): `/now`, `/day`, `/desk`, `/park`, `/meeting`, `/recap`, `/pranayama`, `/tracks`, `/voice-language`.

## Phase 1: shipped on preview
- **Moment Button** ("I need a minute"): big mint button at the top of Home. Tap 1 opens it, tap 2 picks Too much / Anxious / Upset / Drained (or "Just play something calm") and the reset starts at once. Tap 3 is "Better?". It skips the earbuds screen on purpose. The 5 tracks are saved into the offline audio cache 4s after Home opens. If audio can't load, it paces a breathing guide on screen. After "Not yet" it offers the related reset, plus a "talk to a real person" link.
- **New first 60 seconds**: the welcome screen now leads with "Try it now · 60 seconds", with no sign-up. It goes into the same Moment flow, then "You just did your first reset", then back to the welcome screen to save the name and mobile (the existing OTP flow is unchanged).
- **Day Bookends**: Start my day and Close my day are about a minute of voice plus a one-line note. Close my day shows that morning's line back. The person sets a shift start and length once (night shifts work; `workDayKey` handles past midnight). Home swaps the suggested-reset card for the bookend card from 1h before to 3h after the start, and from 1h before to 4h after the end, until it is done.
- **Desk Body Timer**: Eyes (20-20-20), Posture, Water and Stand, each a 30–36s voiced move. Optional reminders every 30, 45, 60 or 90 minutes rotate the chosen moves. A "Desk break" strip shows on Home, and a local notification fires if the tab is hidden and permission was given.
- **Park the Thought**: speak (browser speech-to-text, en-IN, where supported) or type. You get one calm line, it is saved on the phone, and a Friday-to-Sunday look-back asks "Lighter / Sorted / Still there". There is a "Delete all" button.
  - Crisis wording (EN/HI/TA) is caught on the device and again on the server. It never gets a calm line: it shows "talk to a real person", Get help (Tele-MANAS 14416, 112).
  - AI is behind the `EXPO_PUBLIC_PARK_AI=true` flag, which is off unless set. When on, the text goes to the `park-thought` edge function, which uses Gemini `gemini-flash-lite-latest` with a JSON schema, a 45-word cap and a filter for clinical and HR words. Nothing is stored server-side.
  - When the flag is off, offline, or on any error, it uses the local tagged calm lines.
- **Before-the-Meeting Coach**: Review, 1:1, Client or Hard talk. Three short prompts lead to a voice prep, then a 3-line script in the person's own words, which can be saved locally.
- **Your Week / Your Year recap** (Home tool "Your week" and Profile): built only from the local logs (resets, bookends, parked, desk, meetings). A new person sees an honest empty state. It shows real counts only.
- **Smart once-a-day reminder**: `usualStressHour` needs at least 4 resets with one hour holding 30% or more of them. The recap then offers "Remind me at 3 PM", which turns on one existing local reminder 10 minutes before (moment "Your usual tough moment"). It never duplicates a reminder within 45 minutes.
- **Home simplified**: Moment Button, then one contextual card (bookend or suggested reset), then Your practices, then "For your workday" tools, then moments, then week.

## Phase 2 / 3: shipped on preview
- **Pranayama Studio**: Nadi shodhana, Bhramari and Sheetali, each with a voice intro, an animated pacer for 6 rounds, and a caution line.
- **Life-stage 30-day tracks**: back to work after a baby, new city, first job, and after layoffs. Each is 4 themed weeks plus 2 look-back days, with one prompt and an existing reset per day. It has a 30-dot progress row and "mark done". This is the place for future courses instead of new standalone 7-day courses.
- **Hindi / Tamil scaffolding**: a Voice language setting (stored), the clip naming `<id>.hi.mp3` / `<id>.ta.mp3`, and the first 20 resets ordered for translation in `languages.ts`. The app falls back to English.
- **Renewal gift choice**: `RenewalGiftCard` on Profile for members, with no price anywhere. It is behind `EXPO_PUBLIC_RENEWAL_GIFT=true`, which is off.
- **Cuts and simplifications applied**: no new resets after batch 4 (none added), yoga stays as still pose plus voice, and the feeling flow stays optional behind the Moment Button. The Sounds tab was **not** removed yet (see open decisions).

## Pending
- Voice clips: all 13 English clips were rendered on 28 Oct and passed the length QA (Callirrhoe, 0.92, -16 LUFS). Two needed re-takes because the first takes ran far too long (706s and 113s) and were rejected automatically. Status is in `docs/NEXT-VOICE-QUEUE.md`. The founder should still give them a listening pass. If a script changes, re-run `python3 scripts/build_next_voice.py` (the daily cap resets about 12:30 PM IST); until then that clip is read-along text.
- Hindi/Tamil: needs native-speaker translations and review before rendering.
- Web push for a closed app (Smart Nudge when Praani is not open): still not built. Reminders are local, while open or installed.
- Shareable recap image (with no personal text): not built.
- Commute Mode: not built as a separate screen (the existing Offline screen covers saved resets).
- Open decisions for the founder: the renewal gift options (desk kit and season pack need sourcing), and whether to fold the Sounds tab into Focus/Commute.

## Flags (all off in production unless set)
`EXPO_PUBLIC_PARK_AI`, `EXPO_PUBLIC_RENEWAL_GIFT`. Everything else is local and needs no backend.

## Backend change log
- 28 Oct 2026: added the function secret `GEMINI_API_KEY` (value never printed). Deployed the new edge function `park-thought` (additive). A snapshot of the existing function list was taken first (`/tmp/sb-backup/functions-*.json` on the box). No migrations and no table changes.
- Rollback: delete the function `park-thought` in the Supabase dashboard (no other function depends on it).

## Polish pass (28 Oct, 11:00–11:45 IST)
- **park-thought abuse protection** (deployed and retested):
  - It only accepts calls from praani.app, the wellness pages.dev previews and localhost (others get 403).
  - Limits: 20 calls a day per signed-in member (JWT) and 40 per guest network (/24, salted hash, raw IPs never stored), with a 3,000-a-day ceiling for the whole app. Over the limit it returns 429 and the app quietly uses its built-in line.
  - The counter lives in a new table `park_thought_usage` plus the RPC `park_thought_hit` (migration `20261028110000_park_thought_rate_limit.sql`). RLS is on with no policies, so only the service role can use it.
  - Tested: the 41st call from one network got 429, a bad origin got 403, and crisis wording got the helpline handoff. Test rows were deleted.
- **EXPO_PUBLIC_PARK_AI=true** is set on the Cloudflare `wellness` project for **preview** only. Production does not have it.
- **Client fix:** the Supabase URL and key now come from `getBillingExtra()`; the raw env read was inlined as empty, so the AI was never being called.
- **Voice QA:** `scripts/qa_next_voice.py` transcribes each clip with faster-whisper and checks word match, speaking speed and the longest pause.
  - `desk-stand` (only 18% of the words matched) and `pranayama-bhramari` (a 12s silent gap) were re-rendered and now pass: 100% and 98.7% match.
  - All 13 now match the script at 95% or better. The desk moves run slower (79–92 words a minute) on purpose, to leave time to move.
  - Real clip lengths are written to `NEXT_VOICE_SEC`, and the tiles show them.
- **Welcome:** "Try it now · 60 seconds" is the only filled button. Saving the name is an outline "Save my name and continue", with Skip and Sign in below.
- **Fonts:** Noto Sans Tamil Medium (74 KB) and a Noto Devanagari subset are bundled and loaded only on Voice language (OFL, `assets/fonts/NOTO-LICENSE.txt`).

## Next 5 + premium Home (28 Oct, afternoon) — preview only, no paid API
All on-device (AsyncStorage) unless noted. Payments/OTP logic untouched (KitJoin only gains a TrustStrip link).
- **Trust pack** `/trust` (`screens/TrustScreen`, copy `content/trust.ts`): plain-words privacy, "When you pay" (one-time, no auto-renew, Razorpay, PDF receipt in You), founder note (Bala Murugan — founder should rewrite in his words). No refund promise, no ratings/reviewers. `TrustStrip` on membership Plan + Details steps; Profile "Privacy in plain words" opens it.
- **Work words** `/words`: Say no / Soften an email / Ask for leave / Push back. `logic/workWords.ts` templates + rule-based softener + harshness meter. Copy button; nothing saved.
- **Sleep kit** `/sleep`: Can't sleep (4-in/6-out pacer + existing reset `before-sleep-park-tomorrow` audio + 20-minute rule), wind-down 15–60 min with local bell and "Phone down" screen, after-night-shift plan (`logic/sleep.ts`), sleep log + 7-night bars.
- **Focus blocks** `/focus`: 25/50/90 with 5/10/15 breaks, local chime (`assets/audio/endingbell1.mp3`), logged to `praani.next.focus.v1` + activity streak, counted in recap.
- **Check-in** `/check-in`: two taps (mood, energy) + optional one line; week pattern names a drain day only after 5 check-ins over 3 weekdays; 6-question burnout self-check (`logic/checkin.ts`), "reflection, not a diagnosis", heavy answers → Tele-MANAS 14416 / 112 / GetHelp; answers not saved.
- Recap counts focus blocks/minutes, sleep nights, check-ins. Streak counts focus/sleep/check-in/words via `logActivity`.
- **Home**: tools row leads with Work words, Focus, Check-in, Sleep kit (Sleep first after 9 PM). Time-of-day painted backdrop (`components/home/v3/HomeBackdrop.tsx`, `assets/images/home/{morning,day,dusk,night}.jpg` 14–25 KB) with one slow blurred drifting light (still under reduced motion). Your practices = painted picture cards (1 large Breathe + Yoga/Walk pair; `assets/images/practices/*.jpg` 20–30 KB), duration chip, frosted play.
- QA: `__tests__/kits.test.ts`; shots `scripts/shot-next5.mjs`, `scripts/shot-home-next5.mjs` → `shots/next5/`.
- Not built from the table (needs partners/paid/OAuth): counsellor sessions, AI chat, calendar nudges, buddy, family plan; web push still pending.
- **Home polish pass 2**: Start/Close my day card shows sunrise/dusk art behind a left fade; the suggested-reset hero carries the time-of-day art at the top; workday tool cards have per-tool tints, lit glyph chips and depth; moment cards, week strip, 7-day course card and Your week card share `components/home/v3/richCard.ts` (tinted glows + shadow). Yoga line "Gentle desk stretches." **Founder note on /trust still needs Bala's approval.**
