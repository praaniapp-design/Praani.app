/**
 * Trainer-authored Mood Flows — Daily Flow–style stacks matched to feeling.
 * Every step ID must exist in contentEffects.ts.
 */
import type { HomeMoodPillId } from '../utils/homeMoodPills'
import type { DailyRoutineStep, ResetDurationBucket } from './resetProtocols'

export type MoodFlowId =
  | 'mood-calm'
  | 'mood-tired'
  | 'mood-anxious'
  | 'mood-focused'
  | 'mood-sleepy'
  | 'mood-high-stress'

export type MoodFlow = {
  id: MoodFlowId
  pillId: HomeMoodPillId | 'high-stress'
  title: string
  subtitle: string
  /** Trainer intent — shown on prescription cards */
  intent: string
  totalMinutesLabel: string
  bucket: ResetDurationBucket
  steps: DailyRoutineStep[]
}

export const MOOD_FLOWS: MoodFlow[] = [
  {
    id: 'mood-anxious',
    pillId: 'anxious',
    title: 'Stress reset',
    subtitle: 'Downshift → release → settle',
    intent: 'Quiet a spiked nervous system before any activating work.',
    totalMinutesLabel: '~20 min',
    bucket: '20',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'physiological-sigh',
        durationSec: 90,
        label: 'Physiological sigh',
      },
      { modality: 'yoga', courseId: 'stress-relief-15', label: 'Stress release' },
      {
        modality: 'listen',
        soundTrackId: 'essential-breathing-6',
        label: 'Breathing meditation',
      },
    ],
  },
  {
    id: 'mood-high-stress',
    pillId: 'high-stress',
    title: 'Acute calm',
    subtitle: 'Breathe first — then gentle floor work',
    intent: 'When stress is 8+, always downshift with breath before yoga or walk.',
    totalMinutesLabel: '~18 min',
    bucket: '20',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'physiological-sigh',
        durationSec: 90,
        label: 'Physiological sigh',
      },
      {
        modality: 'breathe',
        techniqueId: 'long-exhale',
        durationSec: 120,
        label: 'Long exhale',
      },
      { modality: 'yoga', courseId: 'decompress-8', label: 'Quick floor rest' },
      {
        modality: 'listen',
        soundTrackId: 'essential-breathing-6',
        label: 'Breathing meditation',
      },
    ],
  },
  {
    id: 'mood-tired',
    pillId: 'tired',
    title: 'Gentle lift',
    subtitle: 'Breath → soft movement → short walk',
    intent: 'Raise energy softly — no HIIT, no wind-down.',
    totalMinutesLabel: '~20 min',
    bucket: '20',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'coherent',
        durationSec: 120,
        label: 'Coherent breath',
      },
      { modality: 'yoga', courseId: 'morning-flow', label: 'Morning wake-up' },
      { modality: 'walk', targetMinutes: 5, label: 'Short walk' },
    ],
  },
  {
    id: 'mood-focused',
    pillId: 'focused',
    title: 'Clear focus',
    subtitle: 'Steady breath → balance → focus audio',
    intent: 'Train attention without overstimulating the system.',
    totalMinutesLabel: '~18 min',
    bucket: '20',
    steps: [
      { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
      { modality: 'yoga', courseId: 'focus-balance-10', label: 'Balance & focus' },
      {
        modality: 'listen',
        soundTrackId: 'essential-breathing-6',
        label: 'Breathing meditation',
      },
    ],
  },
  {
    id: 'mood-calm',
    pillId: 'calm',
    title: 'Stay steady',
    subtitle: 'Breath → calm yoga → body scan',
    intent: 'Deepen regulation when you already feel okay.',
    totalMinutesLabel: '~18 min',
    bucket: '20',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'coherent',
        durationSec: 120,
        label: 'Coherent breath',
      },
      { modality: 'yoga', courseId: 'calm-breath-10', label: 'Breath & center' },
      {
        modality: 'listen',
        soundTrackId: 'essential-body-scan-3',
        label: 'Body scan',
      },
    ],
  },
  {
    id: 'mood-sleepy',
    pillId: 'sleepy',
    title: 'Wind down',
    subtitle: 'Long exhale → evening yoga → sleep audio',
    intent: 'Parasympathetic close — no walk, no activating shapes.',
    totalMinutesLabel: '~22 min',
    bucket: '20',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'long-exhale',
        durationSec: 120,
        label: 'Long exhale',
      },
      { modality: 'yoga', courseId: 'evening-unwind', label: 'Evening unwind' },
      {
        modality: 'listen',
        soundTrackId: 'essential-complete-19',
        label: 'Complete meditation',
      },
    ],
  },
]

const BY_ID = new Map(MOOD_FLOWS.map((f) => [f.id, f]))
const BY_PILL = new Map(
  MOOD_FLOWS.filter((f) => f.pillId !== 'high-stress').map((f) => [f.pillId as HomeMoodPillId, f])
)

export function getMoodFlowById(id: string): MoodFlow | undefined {
  return BY_ID.get(id as MoodFlowId)
}

export function getMoodFlowForPill(pillId: HomeMoodPillId): MoodFlow {
  return BY_PILL.get(pillId) ?? BY_ID.get('mood-calm')!
}

export function getHighStressMoodFlow(): MoodFlow {
  return BY_ID.get('mood-high-stress')!
}

export function allMoodFlowSteps(): DailyRoutineStep[] {
  return MOOD_FLOWS.flatMap((f) => f.steps)
}
