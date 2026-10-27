# Native audio: current setup and expo-audio migration plan

## Done (this branch)

- iOS: `app.json → ios.infoPlist.UIBackgroundModes = ["audio"]`. With the existing
  `staysActiveInBackground: true` in `useResetPlayer`, a reset keeps playing when the phone locks
  or the user switches apps (that needs a new native build, not just an OTA update).
- Leaving Moment (tab bar, back, another screen) pauses the reset. Coming back shows **Resume**,
  so the outcome question is never lost.
- Web/PWA: resets aren't precached. Each one is cached the first time it plays (cache
  `praani-reset-audio-v1`) and served with range support after that.

## Why migrate

`expo-av` is deprecated as of SDK 53/54 and is expected to be removed in SDK 55. `expo-audio` is
its replacement. It's hook-based (`useAudioPlayer`, `useAudioPlayerStatus`), supports lock-screen
controls, and fixes several web quirks.

## Where expo-av is used (7 files)

| File | Use | Effort |
|---|---|---|
| `moment/components/reset/useResetPlayer.ts` | Guided resets (core) | S, ~60 lines behind one hook |
| `moment/screens/MomentSessionScreen.tsx` | Moment ambient + cues | M |
| `moment/content/audio.ts` | Moment audio helpers | S |
| `screens/SoundTherapyScreen.tsx` | Sound tab ambient loops | M (looping, cross-fade) |
| `components/breathing/BreathingExercise.tsx`, `data/breatheAudioAssets.ts` | Breathe cues/soundscape | M |
| `hooks/useSessionTimer.ts` | Timer bell | S |

## Plan (about 1.5–2 days, with a native build)

1. `npx expo install expo-audio`, and add the `expo-audio` config plugin with
   `enableBackgroundPlayback: true` (replaces the manual UIBackgroundModes entry).
2. Rewrite `useResetPlayer` on `useAudioPlayer` + `useAudioPlayerStatus`. Keep the same return
   shape (`state, pos, dur, load, pause, resume, unload`) so ResetFlow doesn't change.
   Call `setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true })`.
3. Turn on lock-screen / Now Playing metadata (title = track title, artist = "Praani").
4. Port Sound tab, Breathe and Moment ambient one at a time, each behind its own small hook.
5. Remove `expo-av`. QA on a real iPhone (silent switch, lock screen, Bluetooth earbuds,
   call interruption) and an Android device (audio focus, notification controls).

Not done here: it touches 7 files and needs a native build to verify. The founder should
schedule it before the SDK 55 upgrade.
