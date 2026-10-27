# Media stop-on-exit matrix

**Rule:** Leaving a session must stop/unload playback. Ghost audio/video on Home = **P0**.

## Code-audit baseline (2026-08-21, static review)

| Surface | Cleanup mechanism (code) | Risk notes | Manual status |
|---------|--------------------------|------------|---------------|
| **ListenPlayer** | `unloadAll()` on effect cleanup + reset exit/next + finish | Sets `staysActiveInBackground: true` — OS background may keep audio by design; **navigation away must still unload**. Verify ambient + main both clear. | **Pass (local b2900d3)** |
| **SoundTherapy** | `useFocusEffect` cleanup + unmount `stop()` | Good pattern. Verify tab switch away from Sounds. | **Pass (local b2900d3)** |
| **BreathingSession** | `BreathingExercise` releases session audio on unmount (`releaseBreatheSessionAudio`) | Verify bg music + phase cues stop on header back and reset exit. | **Pass (local b2900d3)** |
| **GuidedVideoPlayer** | `GuidedYoutubePlayer` `destroy()` on effect cleanup | Relies on screen **unmount**. Modal + fast remount: verify no dual players. Back/close must unmount. | **Pass (local b2900d3)** — back → Home; 1 hidden iframe may linger in DOM |
| **WalkSession** | Timers/sensors + `resetExit` | No AV typically; assert no runaway timers after back. | ☐ |

## Manual matrix (fill per platform)

### Web Chrome

| Surface | Header back | Navigate Home | Open other session | App background 2m | Pass? |
|---------|-------------|---------------|--------------------|-------------------|-------|
| ListenPlayer | Close → home (F-010/F-012) | — | → Guided video OK (F-014) | ☐ device | **Pass (web)** |
| SoundTherapy | — | Tab Home (F-010) | → Breathe OK (F-014) | ☐ | **Pass (web)** |
| BreathingSession | Close / resetExit → Home | — | — | ☐ | **Pass (web)** |
| GuidedVideoPlayer | Go back → 0 YT iframes (F-010) | — | — | ☐ | **Pass (web)** |
| WalkSession | Go back before sensors start | — | — | ☐ | **Pass (web)** |

### Android

| Surface | Header back | Hardware back | Tab Home | Other session | Pass? |
|---------|-------------|---------------|----------|---------------|-------|
| ListenPlayer | | | | | |
| SoundTherapy | | | | | |
| BreathingSession | | | | | |
| GuidedVideoPlayer | | | | | |
| WalkSession | | | | | |

### iOS

| Surface | Header back | Home gesture / tab | Other session | Silent switch | Pass? |
|---------|-------------|--------------------|---------------|---------------|-------|
| ListenPlayer | | | | | |
| SoundTherapy | | | | | |
| BreathingSession | | | | | |
| GuidedVideoPlayer | | | | | |
| WalkSession | | | | | |

## Overlap attacks (always P0 if fail)

1. Start Listen → immediately open Guided Video (without waiting).  
2. Start Sounds loop → open Breathe session.  
3. Daily Flow: breathe → video → back mid-video → confirm silence + flow state.  
4. Listen with ambient on → back → confirm **both** dead.  
