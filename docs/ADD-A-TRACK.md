# How to add a guided reset (plain English)

Adding a new voice reset takes three steps. You never touch app code.

## 1. Drop the recording in the folder

Put the original recording in **`audio-source/resets/`**.

- Best: a WAV or FLAC straight from the recording. An MP3 also works.
- Name it after the track, lowercase with dashes, e.g. `when-a-meeting-runs-over.wav`.
- Don't trim it, don't add music, don't make it louder. The script handles all of that.

This folder is **not** shipped inside the app. It's the master copy we keep.

## 2. Add one row to the spreadsheet

Open **`docs/track-intake-template.csv`** (Excel, Numbers or Google Sheets all work) and add one row.
Each row is one track. The columns are:

| Column | What to write | Example |
|---|---|---|
| `id` | Same as the file name, without the extension | `when-a-meeting-runs-over` |
| `title` | The title people see. Written exactly as you want it | `When a Meeting Runs Over` |
| `source` | The file name you dropped in step 1 | `when-a-meeting-runs-over.wav` |
| `time_blocks` | When it fits the day. Any of `morning`, `midday`, `afternoon`, `evening`, `night`, separated by `\|`. Leave it empty if it fits any time | `midday\|afternoon` |
| `time_locked` | `yes` if the title names a time of day (like "Start Your Day…"). Then the app only offers it in those time blocks | `no` |
| `is_hero` | `yes` if it should be the main track (hero A) for its first time block. Each block has exactly one hero | `no` |
| `intents` | Quick-chip ids it answers (optional). See the chip list in `moment/content/resets.ts` | `urgent` |
| `moods` | Moods from "What's on your mind?", separated by `\|` | `overwhelmed\|scattered` |
| `situations` | Situations it helps with. List the main one first | `too_much\|cant_focus` |
| `needs` | What the person wants: `calm`, `clear`, `confident`, `let_go`, `get_going` | `clear` |
| `explore_group` | Explore shelf: `work`, `mind` or `life` | `work` |
| `explore_rank` | Position on that shelf (1 = first) | `9` |
| `related` | 1–2 track ids to offer if it didn't land ("About the same") | `too-much-to-do` |
| `transcript_first_line` | The first spoken line, for search and QA | `The meeting ran long, and…` |
| `status` | `live` to ship, `draft` to keep it out of the app for now | `live` |
| `notes` | Anything for the team | |
| `hero_b` | `yes` for the second hero of its first time block. A plays on even days of the year, B on odd days, and if today's hero is done the other one is promoted. At most one per block | `yes` |
| `window` | Weekly window, local time, `<day><hour>-<day><hour>`. Outside it the track is hidden everywhere. On Monday morning an open window track becomes the hero; at other open times it is alt #1 | `sun17-mon11` |
| `added` | Date added, `YYYY-MM-DD`. Explore shows a "New" pill for 14 days | `2026-10-11` |

The allowed mood / situation / need words are listed in `moment/content/mind.ts`. If you
mistype one, step 3 stops and tells you which row is wrong.

## 3. Run the script

```bash
npm run build:resets
```

For every new or changed recording, the script:

1. trims silence from the start and end (it never cuts words),
2. adds 0.6 s of quiet before the voice and 1.5 s after it, so nothing starts or ends abruptly,
3. evens out the volume to −16 LUFS, with peaks kept at or below −1.5 dBTP, so every track
   sounds equally loud and doesn't distort on earbuds,
4. saves a small 64 kbps mono MP3 in `assets/audio/resets/`. That's the file the app ships,
5. rewrites the track list the app reads (`manifest.json`, `tracks.generated.ts`, `resetAudio.ts`),
   with real durations measured from the finished file.

Then run the tests (`npm test`). They check that every mood → situation → need path still leads
to a track, and that time-of-day tracks never show up at the wrong time. Commit the new MP3,
the CSV row and the regenerated files together.

## Good to know

- **Re-running is safe.** Tracks whose recording hasn't changed are skipped. To redo all of them
  (say, after changing the volume target), run `node scripts/build-resets.js --force`.
- **Check only:** `npm run check:resets` changes nothing. It fails if the CSV and the shipped
  files have drifted apart, which makes it a good CI step.
- **Renaming a title** = edit the `title` cell and run the script. There's no need to re-record.
- **Removing a track** = delete its row and run the script. The shipped MP3 is removed too.
- **Needs:** `ffmpeg` installed (`brew install ffmpeg` on a Mac).
- The 60-Second Reset actually plays for about 1:31. The app shows the real length next to the
  title. Founder decision pending: rename it, or record a true 60-second cut.
