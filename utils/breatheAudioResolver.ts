import type { BreathingAudioId } from '../data/breathingTechniques'
import type { GuidedBreathingMode } from '../data/breatheAudioAssets'

/** Inhale / exhale / specialty — Tibetan bell one-shot. */
export const TIBETAN_BELL_PHASE_IDS: ReadonlySet<BreathingAudioId> = new Set([
  'inhale',
  'exhale',
  'sighOut',
  'hum',
  'ha',
])

export const HOLD_VOICE_ID = 'hold' as const

export const CONFIRMED_AUDIO_IDS: ReadonlySet<BreathingAudioId> = new Set([HOLD_VOICE_ID])

/** @deprecated Use CONFIRMED_AUDIO_IDS */
export const CONFIRMED_VOICE_IDS = CONFIRMED_AUDIO_IDS

export type ResolvedPhaseAudio = { kind: 'none' } | { kind: 'voiceCue'; audioId: 'hold' }

function resolveClipId(audioId: BreathingAudioId | null): BreathingAudioId | null {
  if (!audioId) {
    return null
  }
  if (audioId === 'inhaleMore') {
    return 'inhale'
  }
  if (audioId === 'hold') {
    return 'hold'
  }
  if (TIBETAN_BELL_PHASE_IDS.has(audioId)) {
    return audioId
  }
  return null
}

/** @deprecated */
export function isBreathSfxId(_audioId: BreathingAudioId): boolean {
  return false
}

/** @deprecated No bell mode — always returns false */
export function isTibetanBellPhase(_audioId: BreathingAudioId): boolean {
  return false
}

/**
 * Resolve audio for a breathing phase.
 *
 * voice mode — Laura "hold" cue on hold phases only; silence on everything else.
 * music mode — always silent (background music handled separately in BreathingExercise).
 * disabled   — always silent.
 */
export function resolveAudioForPhase(
  phaseMs: number,
  audioId: BreathingAudioId | null,
  mode: GuidedBreathingMode,
  /** Unused — kept for API compatibility. */
  _isFirstStep: boolean = false
): ResolvedPhaseAudio {
  if (mode === 'disabled' || mode === 'music' || phaseMs <= 0) {
    return { kind: 'none' }
  }

  const clipId = resolveClipId(audioId)
  if (!clipId || clipId !== 'hold') {
    return { kind: 'none' }
  }

  // voice mode — only the hold phase gets a cue
  return { kind: 'voiceCue', audioId: 'hold' }
}
