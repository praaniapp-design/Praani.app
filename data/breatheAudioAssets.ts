import { Audio } from 'expo-av'
import type { BreathingAudioId } from './breathingTechniques'
import type { ResolvedPhaseAudio } from '../utils/breatheAudioResolver'

export type GuidedBreathingMode = 'disabled' | 'voice' | 'bell'

const HOLD_VOICE = require('../assets/audio/laurahold.mp3')
const TIBETAN_BELL = require('../assets/audio/Tibetian_bell.mp3')
const ENDING_BELL = require('../assets/audio/endingbell1.mp3')

export type BreatheSessionSounds = {
  holdVoice?: Audio.Sound
  tibetanBell?: Audio.Sound
  endingBell?: Audio.Sound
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
  await Promise.all([stopSound(sounds.tibetanBell), stopSound(sounds.holdVoice)])
}

export async function setupBreatheSessionAudio(
  _mode: GuidedBreathingMode
): Promise<BreatheSessionSounds> {
  await Audio.setAudioModeAsync({ playsInSilentModeIOS: true })

  const [{ sound: holdVoice }, { sound: tibetanBell }, { sound: endingBell }] = await Promise.all([
    Audio.Sound.createAsync(HOLD_VOICE, { isLooping: false }),
    Audio.Sound.createAsync(TIBETAN_BELL),
    Audio.Sound.createAsync(ENDING_BELL),
  ])

  return { holdVoice, tibetanBell, endingBell }
}

export async function releaseBreatheSessionAudio(sounds: BreatheSessionSounds): Promise<void> {
  await stopPhaseAudio(sounds)
  await Promise.all([
    sounds.holdVoice?.unloadAsync().catch(() => {}),
    sounds.tibetanBell?.unloadAsync().catch(() => {}),
    sounds.endingBell?.unloadAsync().catch(() => {}),
  ])
}

export async function playResolvedPhaseCue(
  sounds: BreatheSessionSounds,
  resolved: ResolvedPhaseAudio
): Promise<void> {
  await stopPhaseAudio(sounds)

  if (resolved.kind === 'none') return

  if (resolved.kind === 'voiceCue') {
    await sounds.holdVoice?.playFromPositionAsync(0).catch(() => {})
    return
  }

  await sounds.tibetanBell?.playFromPositionAsync(0).catch(() => {})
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
