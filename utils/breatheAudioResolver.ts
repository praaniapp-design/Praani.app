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

export type ResolvedPhaseAudio =
  | { kind: 'none' }
  | { kind: 'tibetanBell' }
  | { kind: 'voiceCue'; audioId: 'hold' }

const PHASE_BELL_MIN_MS = 1500

function resolveClipId(audioId: BreathingAudioId | null): BreathingAudioId | null {
  if (!audioId) return null
  if (audioId === 'inhaleMore') return 'inhale'
  if (audioId === 'hold') return 'hold'
  if (TIBETAN_BELL_PHASE_IDS.has(audioId)) return audioId
  return null
}

/** @deprecated */
export function isBreathSfxId(_audioId: BreathingAudioId): boolean {
  return false
}

export function isTibetanBellPhase(audioId: BreathingAudioId): boolean {
  return TIBETAN_BELL_PHASE_IDS.has(audioId) || audioId === 'inhaleMore'
}

/** Inhale/exhale/specialty → Tibetan bell; hold → Laura voice. */
export function resolveAudioForPhase(
  phaseMs: number,
  audioId: BreathingAudioId | null,
  mode: GuidedBreathingMode
): ResolvedPhaseAudio {
  if (mode === 'disabled' || phaseMs <= 0) return { kind: 'none' }

  const clipId = resolveClipId(audioId)
  if (!clipId) return { kind: 'none' }

  if (clipId === 'hold') {
    return { kind: 'voiceCue', audioId: 'hold' }
  }

  if (mode === 'bell' && phaseMs < PHASE_BELL_MIN_MS) {
    return { kind: 'none' }
  }

  return { kind: 'tibetanBell' }
}
