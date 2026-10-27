# Reset Routing — Ship Notes (2026-10-07)
Branch `preview/reset-routing` (from `preview/reset-audio`). Live praani.app / bb109098/wellness untouched.

## What shipped
- **Manifest** `moment/content/resets.ts` — typed `ResetTrack` (id, title, file, duration_sec, time_blocks, intents, is_hero, related) for all 13 tracks; titles verified against `assets/audio/resets/manifest.json` by test. Chips (`INTENT_CHIPS`) with one-line replies; `EXPLORE_GROUPS` (Work / Mind / Life).
- **Single picker** `moment/logic/routeReset.ts` — `timeBlockFor`, `pickReset` (hero + ≤2 alts + 60-Second Reset, anti-repeat promotes next alt when hero done today), `trackForIntent` (Can't switch off → End of the Day before 21:00, The Day Is Over 21:00–04:59), `availableChips` (unmapped chips auto-hide), `nextRelated`. Old `pickMoment.ts`, `ranker.ts`, `MomentHomeZone.tsx` removed — no second ranker to drift.
- **Persistence** `moment/state/resetStore.ts` — AsyncStorage (localStorage on web) key `praani.resets.v1`: `{id, day, at, outcome}` only. No PII.
- **Player** `moment/components/reset/useResetPlayer.ts` (expo-av, Expo Asset URI on web, soft retry copy on load failure, pause/resume, keeps playing in background tab; end → outcome).
- **Moment screen** (green FAB, `/moment`) `moment/components/reset/ResetFlow.tsx`: dark forest atmosphere, 3D Orb, Fraunces title, time hero + alts + 60-Second Reset, "What's on your mind?" pills → reply line → Begin; playing: thin progress ring, sphere breathes only while voice plays, "m:ss left"; outcome: Better → "Good. Back to what matters." · About the same → next related · Something else → chips. Fade/rise transitions; reduced motion respected.
- **Explore** `/resets` `moment/screens/ResetExploreScreen.tsx` — grouped cards from manifest, tap → same player + outcome.
- **Listen removed**: 8 Listen screens, `components/listen/*` (except `BreathOrb`, used by Skia breath), `services/listen/*`, Listen hooks/utils, legacy meditation web service, listen tests. Old routes (`ListenHome`, `ListenPlayer`, `/listen/*` …) now map to `LegacyListenRedirect` → Explore. Sounds (`SoundTherapy`) + all sound assets kept. User-facing "Meditate/meditation" labels renamed (Resets / Raja Yoga / Breathing reset).
- QA hook: `/moment?at=HH:MM` (web) fixes the clock for screenshots.

## Add a track
1. Drop `assets/audio/resets/<id>.mp3` and add its row to `manifest.json`.
2. Add one entry to `RESETS` in `moment/content/resets.ts` (exact title; time_blocks; intents; related).
3. Add one `require` line to `moment/content/resetAudio.ts` (Metro needs static paths).
4. Optional: add id to an `EXPLORE_GROUPS` group (else it shows under "More resets").
5. `npx jest __tests__/routeReset.test.ts` — validates titles/files/related; any chip whose intent now maps unlocks automatically.

## Limits
- Home not changed (FAB → Moment already; no Home hero line added).
- Still contain the word "meditation": third-party video titles (YouTube/BK), legal docs, essentials catalog track titles, internal ids/types (`meditate` modality, `meditationSlice`, `types/listen.ts`) — kept to avoid breaking persisted state/legal copy.
- `services/listen/*` essentials catalog (older third-party URLs, since removed) still used by Daily Flow / recommender; callers that navigated to the player now land on Explore.
- 8 pre-existing test failures (membershipPromptSlice, storeMigration, listenEssentials) — identical on base branch.

## Batch 2 (tracks 13–22) — 2026-10-07
Added 10 tracks (mp3 128k mono 24 kHz from founder WAVs, transcripts via faster-whisper small in `docs/reset-transcripts/`):
When Someone Upset You · When You Feel Criticised · When You Can't Focus · When the Day Feels Heavy · When You Doubt Yourself · After a Setback · When You're Waiting for an Answer · Before a Difficult Conversation · When You Need to Make a Difficult Decision · When Everything Feels Urgent.
- 14:00–16:59 hero → When the Day Feels Heavy (alts: When You Feel Drained, When You Can't Start; Before You Reply no longer shown as alt).
- Someone upset me → When Someone Upset You (After a Difficult Interaction is its first related; stays evening alt).
- New chips: Got criticised, Can't focus, Doubting myself, Something went wrong, Waiting to hear back, Tough decision, Everything's urgent, Hard conversation ahead. 17 chips total; per-time-block `CHIP_PRIORITY` shows the top 8, the rest behind "More".

## "What's on your mind?" guided flow — 2026-10-07
- Moment screen: compact time hero (sphere + title + Begin) and a large "What's on your mind? / Tell Praani in 3 taps" card; chip wall removed; 60-Second Reset + top alt as quiet links.
- `/mind` (`MindFlowScreen` → `moment/components/reset/MindFlow.tsx`): Step 1 mood → Step 2 situation (filtered by mood) → Step 3 need (filtered by mood+situation) → result (reflection line, one track, ≤2 "or try") → player → outcome (Something else → back to step 2).
- Data: `moment/content/mind.ts` `MIND_TAGS` (mood[], situation[], need[]) for all 23 tracks, mirrored into `manifest.json` (tested). First situation in a track's list = primary.
- Scoring (`moment/logic/mindRoute.ts`): primary situation 5 / secondary 3 · mood 3 · need 2.5 · time block 0.5 · done today −2 · last 3 outcomes ±0.25. Fallback ladder: no situation hit → "closest fit" honest copy; score < 3 → 60-Second Reset.
- Home: `HomeMindCard` under the greeting (light studio card, no sphere). Onboarding: completing Welcome sets a local flag; Home opens `/mind?entry=onboarding` ("How are you feeling right now?", Skip for now). Answers stored locally only (`praani.mind.v1`).
- Adding a track: also add a `MIND_TAGS` entry + the same tags in `manifest.json`; new situations/needs unlock automatically.
