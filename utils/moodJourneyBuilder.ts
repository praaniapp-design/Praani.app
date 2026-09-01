/**
 * Builds a personalized Mood Journey stack from selected modalities + time budget.
 * Uses contentEffects scoring + safety rails; falls back to curated Mood Flows.
 */
import { CONTENT_EFFECT_PROFILES, getContentEffect } from '../data/contentEffects'
import type {
  AvoidWhen,
  ContentEffectProfile,
  ContentModality,
  EffectAxis,
} from '../data/contentEffects'
import { getMoodFlowForPill, getHighStressMoodFlow } from '../data/moodFlows'
import type { DailyRoutineStep } from '../data/resetProtocols'
import { getMoodJourneyFeeling } from '../data/moodJourneyCatalog'
import type { JourneyTimeBudget } from '../data/moodJourneyCatalog'
import type { HomeMoodPillId } from './homeMoodPills'
import { moodPillToCheckin } from './homeMoodPills'

export type BuildMoodJourneyInput = {
  pillId: HomeMoodPillId
  modalities: ContentModality[]
  budgetMin: JourneyTimeBudget
  hour?: number
  /** When true (CheckIn stress ≥ 8), prefer acute high-stress curated path if available */
  forceHighStress?: boolean
}

export type BuiltMoodJourney = {
  id: string
  title: string
  intent: string
  totalMinutesLabel: string
  steps: DailyRoutineStep[]
  stepWhys: string[]
}

const MODALITY_ORDER: ContentModality[] = ['breathe', 'yoga', 'guided_video', 'listen', 'walk']

const YOGA_DURATION_EST: Record<string, number> = {
  'decompress-8': 8,
  'energy-quick-8': 8,
  'easy-stretch-10': 10,
  'calm-breath-10': 10,
  'focus-balance-10': 10,
  'sleep-evening-10': 10,
  'hip-lunch-12': 12,
  'spine-twist-12': 12,
  'morning-flow': 12,
  'stress-relief-15': 15,
  'evening-unwind': 15,
}

const VIDEO_DURATION_EST: Record<string, number> = {
  desk_yoga_001: 5,
  desk_yoga_003: 5,
  'breath-box-2min': 2,
  'breath-478-sleep': 5,
  'breath-nervous-reset': 10,
  'breath-box-5min': 5,
  stretch_002: 16,
  stretch_003: 5,
  bk_meditation_experience_vr: 10,
  meditation_sleep_better_tonight: 20,
  meditation_calm_your_mind: 10,
}

function activeAvoids(pillId: HomeMoodPillId, hour: number, forceHighStress: boolean): AvoidWhen[] {
  const checkin = moodPillToCheckin(pillId)
  const avoids: AvoidWhen[] = []
  if (forceHighStress || checkin.stress >= 8) {
    avoids.push('high_stress')
  }
  if (checkin.energy <= 3) {
    avoids.push('low_energy')
  }
  if (hour >= 20 || hour < 5 || pillId === 'sleepy') {
    avoids.push('pre_sleep')
  }
  return avoids
}

function profileViolates(profile: ContentEffectProfile, avoids: AvoidWhen[]): boolean {
  if (!profile.avoidWhen?.length) {
    return false
  }
  return profile.avoidWhen.some((a) => avoids.includes(a))
}

function scoreProfile(
  profile: ContentEffectProfile,
  axis: EffectAxis,
  avoids: AvoidWhen[]
): number {
  if (profileViolates(profile, avoids)) {
    return -1000
  }
  let score = (profile.mental[axis] ?? 0) * 10
  if (avoids.includes('high_stress') && profile.intensity === 'gentle') {
    score += 4
  }
  if (avoids.includes('high_stress') && profile.intensity === 'activating') {
    score -= 20
  }
  if (avoids.includes('pre_sleep') && profile.intensity === 'activating') {
    score -= 30
  }
  return score
}

function bestProfile(
  modality: ContentModality,
  axis: EffectAxis,
  avoids: AvoidWhen[],
  usedIds: Set<string>
): ContentEffectProfile | undefined {
  let best: ContentEffectProfile | undefined
  let bestScore = -Infinity
  for (const profile of CONTENT_EFFECT_PROFILES) {
    if (profile.modality !== modality) {
      continue
    }
    if (usedIds.has(profile.id)) {
      continue
    }
    const s = scoreProfile(profile, axis, avoids)
    if (s > bestScore) {
      bestScore = s
      best = profile
    }
  }
  if (!best || bestScore < 0) {
    return undefined
  }
  return best
}

function estimateMinutes(step: DailyRoutineStep): number {
  switch (step.modality) {
    case 'breathe':
      return Math.max(1, Math.round(step.durationSec / 60))
    case 'yoga':
      return YOGA_DURATION_EST[step.courseId] ?? 10
    case 'listen':
      return 8
    case 'walk':
      return step.targetMinutes
    case 'guided_video':
      return VIDEO_DURATION_EST[step.videoId] ?? 5
    default:
      return 5
  }
}

function profileToStep(
  profile: ContentEffectProfile,
  budgetMin: JourneyTimeBudget,
  remainingMin: number
): DailyRoutineStep | null {
  switch (profile.modality) {
    case 'breathe': {
      const maxSec = budgetMin <= 5 ? 60 : budgetMin <= 10 ? Math.min(120, remainingMin * 60) : 120
      const durationSec = Math.max(60, Math.min(180, maxSec))
      return {
        modality: 'breathe',
        techniqueId: profile.id,
        durationSec,
        label: profile.why.split('—')[0]?.trim() || 'Breathing',
      }
    }
    case 'yoga': {
      if (remainingMin < 6 && budgetMin <= 5) {
        return null
      }
      return {
        modality: 'yoga',
        courseId: profile.id,
        label: profile.why.split('—')[0]?.trim() || 'Yoga',
      }
    }
    case 'listen':
      return {
        modality: 'listen',
        soundTrackId: profile.id,
        label: profile.why.split('—')[0]?.trim() || 'Meditation',
      }
    case 'walk': {
      const mins = Math.min(remainingMin >= 8 ? 8 : 5, budgetMin <= 5 ? 5 : budgetMin <= 10 ? 5 : 8)
      const walkId = mins >= 8 ? 'walk-8' : 'walk-5'
      if (profile.id !== walkId && getContentEffect(walkId)) {
        return { modality: 'walk', targetMinutes: mins, label: 'Short walk' }
      }
      return {
        modality: 'walk',
        targetMinutes: mins,
        label: 'Short walk',
      }
    }
    case 'guided_video':
      if (remainingMin < 3 && budgetMin <= 5) {
        return null
      }
      return {
        modality: 'guided_video',
        videoId: profile.id,
        durationMin: VIDEO_DURATION_EST[profile.id] ?? 5,
        label: profile.why.split('—')[0]?.trim() || 'Video',
      }
    default:
      return null
  }
}

function maxStepsForBudget(budgetMin: JourneyTimeBudget): number {
  if (budgetMin <= 5) {
    return 2
  }
  if (budgetMin <= 10) {
    return 3
  }
  return 4
}

function usesDefaultModalitySet(pillId: HomeMoodPillId, modalities: ContentModality[]): boolean {
  const defaults = getMoodJourneyFeeling(pillId)
    .modalities.filter((m) => m.defaultOn)
    .map((m) => m.modality)
    .sort()
  const selected = [...modalities].sort()
  return defaults.length === selected.length && defaults.every((m, i) => m === selected[i])
}

/**
 * Build a journey. At 20 min with all default modalities, prefer curated Mood Flow
 * for trainer quality; otherwise score from contentEffects pools.
 */
export function buildMoodJourney(input: BuildMoodJourneyInput): BuiltMoodJourney {
  const hour = input.hour ?? new Date().getHours()
  const feeling = getMoodJourneyFeeling(input.pillId)
  const forceHigh = Boolean(input.forceHighStress)

  if (forceHigh) {
    const flow = getHighStressMoodFlow()
    return {
      id: flow.id,
      title: flow.title,
      intent: flow.intent,
      totalMinutesLabel: flow.totalMinutesLabel,
      steps: flow.steps,
      stepWhys: flow.steps.map((s) => {
        const id =
          s.modality === 'breathe'
            ? s.techniqueId
            : s.modality === 'yoga'
            ? s.courseId
            : s.modality === 'listen'
            ? s.soundTrackId
            : s.modality === 'walk'
            ? `walk-${s.targetMinutes}`
            : s.videoId
        return getContentEffect(id)?.why ?? s.label ?? 'Next step'
      }),
    }
  }

  const selected = input.modalities.filter((m, i, arr) => arr.indexOf(m) === i)
  const ordered = MODALITY_ORDER.filter((m) => selected.includes(m))

  if (
    input.budgetMin === 20 &&
    usesDefaultModalitySet(input.pillId, ordered) &&
    ordered.length > 0
  ) {
    const flow = getMoodFlowForPill(input.pillId)
    return {
      id: flow.id,
      title: flow.title,
      intent: flow.intent,
      totalMinutesLabel: flow.totalMinutesLabel,
      steps: flow.steps,
      stepWhys: flow.steps.map((s) => {
        const id =
          s.modality === 'breathe'
            ? s.techniqueId
            : s.modality === 'yoga'
            ? s.courseId
            : s.modality === 'listen'
            ? s.soundTrackId
            : s.modality === 'walk'
            ? `walk-${s.targetMinutes}`
            : s.videoId
        return getContentEffect(id)?.why ?? s.label ?? 'Next step'
      }),
    }
  }

  const avoids = activeAvoids(input.pillId, hour, forceHigh)
  const usedIds = new Set<string>()
  const steps: DailyRoutineStep[] = []
  const stepWhys: string[] = []
  let remaining = input.budgetMin
  const maxSteps = maxStepsForBudget(input.budgetMin)

  for (const modality of ordered) {
    if (steps.length >= maxSteps || remaining < 1) {
      break
    }
    const profile = bestProfile(modality, feeling.axis, avoids, usedIds)
    if (!profile) {
      continue
    }
    const step = profileToStep(profile, input.budgetMin, remaining)
    if (!step) {
      continue
    }
    const mins = estimateMinutes(step)
    if (mins > remaining + 2 && steps.length > 0) {
      continue
    }
    usedIds.add(profile.id)
    steps.push(step)
    stepWhys.push(profile.why)
    remaining -= mins
  }

  if (steps.length === 0) {
    const flow = getMoodFlowForPill(input.pillId)
    return {
      id: flow.id,
      title: flow.title,
      intent: flow.intent,
      totalMinutesLabel: flow.totalMinutesLabel,
      steps: flow.steps.slice(0, maxStepsForBudget(input.budgetMin)),
      stepWhys: flow.steps.slice(0, maxStepsForBudget(input.budgetMin)).map((s) => s.label ?? ''),
    }
  }

  const total = steps.reduce((sum, s) => sum + estimateMinutes(s), 0)
  return {
    id: `mood-journey-${input.pillId}-${input.budgetMin}`,
    title: feeling.title,
    intent: feeling.intent,
    totalMinutesLabel: `~${total} min`,
    steps,
    stepWhys,
  }
}

export function journeyStepTitle(step: DailyRoutineStep): string {
  if (step.label) {
    return step.label
  }
  switch (step.modality) {
    case 'breathe':
      return 'Breathing'
    case 'yoga':
      return 'Yoga'
    case 'listen':
      return 'Meditation'
    case 'walk':
      return `Walk · ${step.targetMinutes} min`
    case 'guided_video':
      return 'Video'
    default:
      return 'Session'
  }
}
