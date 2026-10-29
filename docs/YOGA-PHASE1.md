# Yoga Phase 1 — daily desk practice

Date: 2026-10-29 · Branch: `preview/content-v2`

Yoga opens on **today’s practice**, not a pose library or a class grid.

## What shipped

- **Yoga hub** (`YogaHome`, and the legacy video route) leads with one time-matched session, a streak / done-today line, and a **What needs attention?** row: Neck, Shoulders, Wrists, Eyes, Hips, Stand. Each chip starts that desk move.
- **Desk set D1–D10** is on the surface again (`DESK_SESSION_COURSE_IDS`). These are the chair and standing sessions in `data/yoga/voice`, 90 seconds to 3 minutes. No mat and no corpse pose. The older office-chair courses stay off the hub: they use floor poses.
- **Work hours** (default Mon–Fri 09:30–18:30) pick a desk move. Before work the hero is Morning Wake-Up, then Morning Flow. After work it is Evening Wind-Down. From 21:30 it is Night Restorative. These flagships stay on the hub even when voice files are still missing.
- **Free access:** the whole desk set, plus Morning Wake-Up. Longer morning flow, evening and night stay with membership.
- **Home:** the Yoga card starts today’s session in one tap. The row under it opens the hub.
- **Player:** `YogaVoiceSessionScreen`. A step plays its clip when the file exists. A missing clip is silence: no voice, no pose-change chime, no error. The timer and the on-screen line keep going. Leaving the screen stops audio. The line “Move gently. Skip anything that doesn't feel right today.” is on the overview and the player. No music under the voice.
- **More** (closed until opened) holds desk time, any voiced full sessions, classes, the pose library and the session builder.

## Try it on preview

1. On a weekday morning before 09:30, Home → Yoga card starts Morning Wake-Up. During work hours it starts a desk move. After 18:30 the hub hero is Evening Wind-Down (membership). From 21:30 it is Night Restorative.
2. Home → Open, or go to `/yoga`. The first thing is that session, not a grid of poses.
3. Tap Neck, Shoulders, Wrists, Eyes, Hips or Stand. Each starts one desk session.
4. Close the player, or leave the screen. Audio should stop. A step with no file stays silent and the timer continues.
5. More → Pose library or Classes, only after that tap.

## Still open

- The remaining voice clips (see `docs/YOGA-VOICE-QUEUE.md`). Missing steps are already mute and paced on screen.
- New desk illustrations. Steps without a honest pose image use the type card.
- Skeleton figure, production deploy, and third-party video are out of this work.
