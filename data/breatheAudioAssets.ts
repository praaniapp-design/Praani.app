import { Audio } from 'expo-av'
import type { BreathingAudioId } from './breathingTechniques'
import type { ResolvedPhaseAudio } from '../utils/breatheAudioResolver'

export type GuidedBreathingMode = 'disabled' | 'voice' | 'music'

const HOLD_VOICE = require('../assets/audio/laurahold.mp3')
const TIBETAN_BELL = require('../assets/audio/Tibetian_bell.mp3')
const ENDING_BELL = require('../assets/audio/endingbell1.mp3')

export type BreatheSessionSounds = {
  holdVoice?: Audio.Sound
  tibetanBell?: Audio.Sound
  endingBell?: Audio.Sound
  backgroundMusic?: Audio.Sound
}

async function stopSound(sound: Audio.Sound | undefined): Promise<void> {
  if (!sound) return
  try {
    await sound.stopAsync()
  } catch {
    // already stopped
  }
}

/** Cut any in-progress phase cue before the next phase starts. */
export async function stopPhaseAudio(sounds: BreatheSessionSounds): Promise<void> {
  await stopSound(sounds.holdVoice)
}

export async function setupBreatheSessionAudio(
  mode: GuidedBreathingMode
): Promise<BreatheSessionSounds> {
  await Audio.setAudioModeAsync({ playsInSilentModeIOS: true, staysActiveInBackground: false })

  const [{ sound: endingBell }, holdVoiceResult] = await Promise.all([
    Audio.Sound.createAsync(ENDING_BELL),
    mode === 'voice'
      ? Audio.Sound.createAsync(HOLD_VOICE, { isLooping: false })
      : Promise.resolve(null),
  ])

  return {
    holdVoice: holdVoiceResult?.sound ?? undefined,
    endingBell,
  }
}

export async function releaseBreatheSessionAudio(sounds: BreatheSessionSounds): Promise<void> {
  await stopPhaseAudio(sounds)
  await stopBackgroundMusic(sounds)
  await Promise.all([
    sounds.holdVoice?.unloadAsync().catch(() => {}),
    sounds.endingBell?.unloadAsync().catch(() => {}),
  ])
}

// ── Background music helpers ──────────────────────────────────────────────────

/** Start (or swap) the background music loop for music mode. */
export async function startBackgroundMusic(
  sounds: BreatheSessionSounds,
  url: string
): Promise<void> {
  await stopBackgroundMusic(sounds)
  try {
    const { sound } = await Audio.Sound.createAsync(
      { uri: url },
      { isLooping: true, volume: 0.55, shouldPlay: true }
    )
    sounds.backgroundMusic = sound
  } catch {
    // Continue session without music if load fails
  }
}

/** Pause the background music (session paused). */
export async function pauseBackgroundMusic(sounds: BreatheSessionSounds): Promise<void> {
  try {
    await sounds.backgroundMusic?.pauseAsync()
  } catch {}
}

/** Resume the background music (session resumed). */
export async function resumeBackgroundMusic(sounds: BreatheSessionSounds): Promise<void> {
  try {
    await sounds.backgroundMusic?.playAsync()
  } catch {}
}

/** Stop and unload the background music. */
export async function stopBackgroundMusic(sounds: BreatheSessionSounds): Promise<void> {
  const s = sounds.backgroundMusic
  if (!s) return
  sounds.backgroundMusic = undefined
  try {
    await s.stopAsync()
    await s.unloadAsync()
  } catch {}
}

export async function playResolvedPhaseCue(
  sounds: BreatheSessionSounds,
  resolved: ResolvedPhaseAudio
): Promise<void> {
  if (resolved.kind === 'none') return
  await stopPhaseAudio(sounds)
  if (resolved.kind === 'voiceCue') {
    await sounds.holdVoice?.playFromPositionAsync(0).catch(() => {})
  }
}

/** @deprecated Use playResolvedPhaseCue */
export async function playPhaseCue(
  _sounds: BreatheSessionSounds,
  _audioId: BreathingAudioId | null | undefined
): Promise<void> {}

export async function playEndingBell(sounds: BreatheSessionSounds): Promise<void> {
  await stopPhaseAudio(sounds)
  await sounds.endingBell?.playFromPositionAsync(0).catch(() => {})
}
