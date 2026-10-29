# Yoga Phase 1 — daily desk practice

Date: 2026-10-29 · Branch: `preview/content-v2`

Yoga opens on **today’s practice**, not a pose library or a class grid.

## What shipped

- **Yoga hub** (`YogaHome`, and the legacy video route) leads with one time-matched session, a streak / done-today line, and a **What needs attention?** row: Neck, Shoulders, Wrists, Eyes, Hips, Stand. Each chip starts that desk move.
- **Desk set D1–D10** is on the surface again (`DESK_SESSION_COURSE_IDS`). These are the chair and standing sessions in `data/yoga/voice`, 90 seconds to 3 minutes. No mat and no corpse pose. The older office-chair courses stay off the hub: they use floor poses.
- **Work hours** (default Mon–Fri 09:30–18:30) pick a desk move. Outside those hours the hub uses Morning, Evening or Night when that session’s voice is complete. Until then it picks a desk move.
- **Free access:** the whole desk set, plus Morning Wake-Up. Longer morning flow, evening and night stay with membership.
- **Home:** the Yoga card starts today’s session in one tap. The row under it opens the hub.
- **Player:** `YogaVoiceSessionScreen`. On-screen cues run even when a clip is missing. Clips play when the file is present. Leaving the screen stops audio. The line “Move gently. Skip anything that doesn't feel right today.” is on the overview and the player. No music under the voice.
- **More** (closed until opened) holds desk time, any voiced full sessions, classes, the pose library and the session builder.

## Try it on preview

1. Home → Yoga card. A desk session should start (chair or standing, under 3 minutes).
2. Home → Open under the practices, or go to `/yoga`. The first thing is today’s session, not a grid of poses.
3. Tap Neck, Shoulders, Wrists, Eyes, Hips or Stand.
4. Close the player. Audio should stop.
5. More → Pose library or Classes, only after that tap.

## Left for Phase 2

- The remaining voice clips (see `docs/YOGA-VOICE-QUEUE.md`). Sessions already show the spoken line on screen.
- Full Morning, Evening and Night voicing. They appear on the hub only after every clip for that session exists.
- New desk illustrations. Steps without a honest pose image use the type card.
- Skeleton figure, production deploy, and third-party video are out of this phase.
