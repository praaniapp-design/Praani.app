# Next-phase voice render queue

Updated 2026-10-28 11:13 IST. Rendered 13 of 13 English clips.
Render: `python3 scripts/build_next_voice.py` (resumable; stops cleanly at the daily cap; cap resets ~12:30 PM IST).
Until a clip is rendered, the app paces the same script on screen (GuidedVoice text fallback).

| Clip | Title | Pacing | Status | Length |
|---|---|---|---|---|
| `start-my-day` | Start my day | 60s | rendered | 46s |
| `close-my-day` | Close my day | 54s | rendered | 48s |
| `meeting-review` | Before a review | 56s | rendered | 59s |
| `meeting-one-on-one` | Before a one-on-one | 49s | rendered | 37s |
| `meeting-client` | Before a client call | 49s | rendered | 39s |
| `meeting-hard-talk` | Before a hard conversation | 56s | rendered | 45s |
| `desk-eyes` | Eyes: 20-20-20 | 30s | rendered | 41s |
| `desk-posture` | Posture reset | 36s | rendered | 33s |
| `desk-water` | Water break | 30s | rendered | 32s |
| `desk-stand` | Stand and stretch | 36s | rendered | 40s |
| `pranayama-nadi` | Nadi shodhana | 49s | rendered | 48s |
| `pranayama-bhramari` | Bhramari | 49s | rendered | 40s |
| `pranayama-sheetali` | Sheetali | 49s | rendered | 38s |

## Hindi and Tamil (scaffolded, not rendered)

Clip naming: `<clipId>.hi.mp3`, `<clipId>.ta.mp3`. Order: the 20 ids in `moment/next/content/languages.ts`
(LANGUAGE_PACK_ORDER), then Moment Button and Bookends. Each script needs a native-speaker translation and review
before rendering (Gemini TTS speaks both). Budget: about 20 clips per language = 40 requests, so roughly half a day of cap each.

## Not rendered on purpose

- No new resets after batch 4 (Page: "pause after batch 4"). The 23 founder tracks are untouched.
