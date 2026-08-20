/**
 * Mood Journey catalog — feeling intents, modality options, time budgets.
 * Used by MoodJourneyScreen + moodJourneyBuilder.
 */
import type { ContentModality, EffectAxis } from './contentEffects'
import type { HomeMoodPillId } from '../utils/homeMoodPills'

export type JourneyTimeBudget = 5 | 10 | 20

export type JourneyModalityOption = {
  modality: ContentModality
  label: string
  hint: string
  defaultOn: boolean
}

export type MoodJourneyFeelingMeta = {
  pillId: HomeMoodPillId
  title: string
  intent: string
  axis: EffectAxis
  modalities: JourneyModalityOption[]
}

export const JOURNEY_TIME_BUDGETS: { minutes: JourneyTimeBudget; label: string; hint: string }[] = [
  { minutes: 5, label: '5 min', hint: 'Quick reset' },
  { minutes: 10, label: '10 min', hint: 'Short practice' },
  { minutes: 20, label: '20 min', hint: 'Full journey' },
]

export const MOOD_JOURNEY_FEELINGS: MoodJourneyFeelingMeta[] = [
  {
    pillId: 'anxious',
    title: 'Feeling stressed',
    intent: 'Quiet a spiked nervous system — start with breath, then release the body.',
    axis: 'stress_relief',
    modalities: [
      {
        modality: 'breathe',
        label: 'Release stress with breath',
        hint: 'Fast downshift for a stress spike',
        defaultOn: true,
      },
      {
        modality: 'yoga',
        label: 'Gentle yoga to unwind',
        hint: 'Floor poses that drain held tension',
        defaultOn: true,
      },
      {
        modality: 'listen',
        label: 'Guided audio to settle',
        hint: 'Calm the mind after the body softens',
        defaultOn: true,
      },
      {
        modality: 'guided_video',
        label: 'Short calm video',
        hint: 'Desk-friendly follow-along (optional)',
        defaultOn: false,
      },
    ],
  },
  {
    pillId: 'tired',
    title: 'Low energy',
    intent: 'Raise energy softly — no HIIT, no wind-down.',
    axis: 'energy',
    modalities: [
      {
        modality: 'breathe',
        label: 'Even breath to wake gently',
        hint: 'Steady rhythm without a hard push',
        defaultOn: true,
      },
      {
        modality: 'yoga',
        label: 'Light yoga to lift the body',
        hint: 'Standing wake-up, not intensity',
        defaultOn: true,
      },
      {
        modality: 'walk',
        label: 'Short walk',
        hint: 'Soft activation outdoors or indoors',
        defaultOn: true,
      },
      {
        modality: 'listen',
        label: 'Gentle audio lift',
        hint: 'Optional wake cues',
        defaultOn: false,
      },
    ],
  },
  {
    pillId: 'focused',
    title: 'Need focus',
    intent: 'Train attention without overstimulating the system.',
    axis: 'focus',
    modalities: [
      {
        modality: 'breathe',
        label: 'Steady breath for clarity',
        hint: 'Box or equal counts to anchor attention',
        defaultOn: true,
      },
      {
        modality: 'yoga',
        label: 'Balance & focus yoga',
        hint: 'Balance shapes that train steady attention',
        defaultOn: true,
      },
      {
        modality: 'listen',
        label: 'Focus meditation',
        hint: 'Breath-led audio for clear work',
        defaultOn: true,
      },
    ],
  },
  {
    pillId: 'calm',
    title: 'Feeling okay',
    intent: 'Deepen regulation when you already feel steady.',
    axis: 'calm',
    modalities: [
      {
        modality: 'breathe',
        label: 'Coherent breath',
        hint: 'Even rhythm to stay balanced',
        defaultOn: true,
      },
      {
        modality: 'yoga',
        label: 'Calm yoga',
        hint: 'Breath-led shapes (optional)',
        defaultOn: false,
      },
      {
        modality: 'listen',
        label: 'Body scan or calm audio',
        hint: 'Anchor in sensation, not rumination',
        defaultOn: true,
      },
    ],
  },
  {
    pillId: 'sleepy',
    title: 'Ready for sleep',
    intent: 'Parasympathetic close — no walk, no activating work.',
    axis: 'rest',
    modalities: [
      {
        modality: 'breathe',
        label: 'Long exhale to settle',
        hint: 'Cue the body toward rest',
        defaultOn: true,
      },
      {
        modality: 'yoga',
        label: 'Evening unwind yoga',
        hint: 'Floor stretches toward sleep',
        defaultOn: true,
      },
      {
        modality: 'listen',
        label: 'Sleep audio',
        hint: 'Close the stack gently',
        defaultOn: true,
      },
    ],
  },
]

const BY_PILL = new Map(MOOD_JOURNEY_FEELINGS.map((f) => [f.pillId, f]))

export function getMoodJourneyFeeling(pillId: HomeMoodPillId): MoodJourneyFeelingMeta {
  return BY_PILL.get(pillId) ?? BY_PILL.get('calm')!
}

export function defaultModalitiesForPill(pillId: HomeMoodPillId): ContentModality[] {
  return getMoodJourneyFeeling(pillId)
    .modalities.filter((m) => m.defaultOn)
    .map((m) => m.modality)
}
