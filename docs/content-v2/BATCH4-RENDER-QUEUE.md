# Batch 4 render queue (scripts written 2026-10-15, audio NOT rendered)

All 13 scripts are in `docs/content-v2/scripts/batch4/` and are `status=draft` rows in `docs/track-intake-template.csv`, so they are invisible in the app. Regenerate scripts and rows with `python3 docs/content-v2/_gen/gen_scripts_b4.py` (idempotent; it never rewrites an existing row).

Render AFTER the yoga clips finish (Gemini cap: 100 requests/day per project). One request per script, 13 in all, so it fits in a single day's cap.

| Order | id | Est. file | Pack |
|---|---|---|---|
| 1 | before-you-share-your-self-review | ~51 s | Appraisal and deadline week |
| 2 | after-you-read-your-rating | ~50 s | Appraisal and deadline week |
| 3 | the-night-before-a-deadline | ~50 s | Appraisal and deadline week |
| 4 | commute-reset | ~69 s | (single reset) |
| 5 | stop-replaying-the-day | ~55 s | Switching off at night |
| 6 | write-tomorrows-first-task | ~49 s | Switching off at night |
| 7 | the-last-screen-of-the-day | ~48 s | Switching off at night |
| 8 | after-a-tough-team-meeting | ~51 s | For managers |
| 9 | before-giving-feedback | ~45 s | For managers |
| 10-13 | desk-eye-break, desk-posture-reset, desk-neck-release, desk-stand-and-walk-break | ~45-48 s | Desk breaks |

## Release steps per track
1. Render with `_gen/tts_render_batch.py` (voice Callirrhoe, model gemini-2.5-flash-preview-tts, unchanged prompt). Put the FLAC in `audio-source/resets/<id>.flac`.
2. Run transcript QA (faster-whisper) and a listen. Fix or re-take if it fails.
3. In `docs/track-intake-template.csv` change `status` from `draft` to `live`.
4. `npm run build:resets` then `npm test`. Commit MP3, CSV and generated files together.
5. A pack in `moment/content/packs.ts` appears in Explore by itself once all its `core` resets are live.

## Known deviations from the brief (decided, not hidden)
- The "30-second" desk breaks are written at 45-48 s files, because new resets have a 45 s floor. The spoken part is about 35 s.
- The commute reset is 69 s, not 2 minutes, because new resets are capped at 90 s. A longer version would need a lock change.
- No new reset is free. Free resets are the heroes, hero Bs and windowed tracks only (`moment/logic/access.ts`), and none of these is one.
