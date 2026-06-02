import type { BreathingAudioId } from './breathingTechniques'

export type StepMetadata = {
  id: 'inhale' | 'exhale' | 'hold'
  audioId: BreathingAudioId | null
  duration: number
  label: string
  skipped: boolean
}

const DEFAULT_LABELS = ['Inhale', 'Hold', 'Exhale', 'Hold'] as const
const SLOT_IDS = ['inhale', 'hold', 'exhale', 'hold'] as const

export function buildStepsMetadata(
  steps: [number, number, number, number],
  stepLabels?: [string, string, string, string],
  stepAudioIds?: [
    BreathingAudioId | '',
    BreathingAudioId | '',
    BreathingAudioId | '',
    BreathingAudioId | ''
  ]
): StepMetadata[] {
  const labels = stepLabels ?? [...DEFAULT_LABELS]
  return SLOT_IDS.map((id, i) => {
    const rawAudio = stepAudioIds?.[i]
    const audioId: BreathingAudioId | null =
      rawAudio === '' ? null : rawAudio ?? (id as BreathingAudioId)
    return {
      id,
      audioId,
      duration: steps[i],
      label: labels[i] || DEFAULT_LABELS[i],
      skipped: steps[i] === 0,
    }
  })
}
