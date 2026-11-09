# Voice guidance for the visible Yoga classes (9 Nov 2026)

Scope: the 16 classes reachable from `/yoga/classes` (8 categories, 23 poses), played by `GuidedSession` (`/yoga/session`).
Hidden Stretch, the pose library, Core & strength (`strength-core-15`) and every other GuidedSession entry are unchanged.

- Plan: `data/yoga/voice/studio-yoga-voice-plan.json` (from the v2 cue manifest, revised safe schedule, 8 Nov 2026).
  It is the single source for each class's per-pose seconds **and** its cue times, so the timer and the voice cannot drift.
- Rules (tests: `__tests__/studioYogaVoicePlan.test.ts`): ≥5 s after a setup/switch cue, ≥3 s quiet after a hold cue,
  exit cue ends 2 s before the pose ends, one-sided poses switch halfway (equal time per side). Voice only, no music,
  no intro/outro: a class starts on its first pose's setup cue.
- Minute labels are the true lengths (rounded); the duration normalizer is skipped for these classes.
- Art/labels: Upward-Facing Dog → Low Cobra (`cobra`), Pigeon → Half Pigeon (`pigeon-half`), Tree keeps `tree`
  ("Tree with Arms Up", arms up as the voice says; neither tree image shows the lifted foot — both are side views).
- Player: `engine/studioVoiceScheduler.ts` arms each cue from the SessionClock tick it belongs to;
  `services/voice/studioCuePlayer.ts` uses one `<audio>` element on web, unlocked in the Start tap (iOS).
  Pause pauses the clip, resume continues it, skip/back/rest/exit cut it. Hiding the tab pauses the class.
- Clips: 68 new in `assets/audio/yoga-studio/`, 10 reused from `assets/audio/yoga/`. Cached at runtime by the
  service worker's same-origin mp3 CacheFirst rule (warmed when a class opens).
