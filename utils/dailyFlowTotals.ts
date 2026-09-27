import { getTechniqueById } from '../data/breathingTechniques'
import { getGuidedVideoById } from '../data/guidedVideos'
import { getYogaCourseById } from '../data/yoga-data'
import type { DailyRoutineStep } from '../data/resetProtocols'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'

export type SoftTotal = {
  /** Known minutes summed from content that has a duration. */
  knownMin: number
  /** True when at least one step has unknown duration. */
  hasUnknown: boolean
  /** User-facing label, e.g. "About 25 min" or "About 20–30 min". */
  label: string | null
}

function stepMinutes(step: DailyRoutineStep): number | null {
  switch (step.modality) {
    case 'breathe':
      return Math.max(1, Math.round(step.durationSec / 60))
    case 'walk':
      return step.targetMinutes
    case 'yoga': {
      const course = getYogaCourseById(step.courseId)
      return course?.duration_minutes ?? null
    }
    case 'listen': {
      const session = getBundledEssentialsCatalog().sessions.find((s) => s.id === step.soundTrackId)
      if (!session) {
        return null
      }
      return Math.max(1, Math.round(session.durationMs / 60000))
    }
    case 'guided_video': {
      if (step.durationMin != null) {
        return step.durationMin
      }
      const video = getGuidedVideoById(step.videoId)
      if (video?.durationSec != null) {
        return Math.max(1, Math.round(video.durationSec / 60))
      }
      return null
    }
    default:
      return null
  }
}

/** Soft duration estimate — never claims precision the content cannot support. */
export function estimateFlowTotal(steps: DailyRoutineStep[]): SoftTotal {
  let knownMin = 0
  let hasUnknown = false
  for (const step of steps) {
    const m = stepMinutes(step)
    if (m == null) {
      hasUnknown = true
    } else {
      knownMin += m
    }
  }
  if (steps.length === 0) {
    return { knownMin: 0, hasUnknown: false, label: null }
  }
  if (knownMin === 0 && hasUnknown) {
    return { knownMin: 0, hasUnknown: true, label: null }
  }
  if (hasUnknown) {
    const low = knownMin
    const high = knownMin + 15
    return { knownMin, hasUnknown: true, label: `About ${low}–${high} min` }
  }
  return { knownMin, hasUnknown: false, label: `About ${knownMin} min` }
}

export function resolveStepDurationLabel(step: DailyRoutineStep): string | null {
  const mins = stepMinutes(step)
  return mins == null ? null : `${mins} min`
}

export function modalityLabel(modality: DailyRoutineStep['modality']): string {
  switch (modality) {
    case 'breathe':
      return 'Breathe'
    case 'yoga':
      return 'Yoga'
    case 'listen':
      return 'Meditate'
    case 'walk':
      return 'Walk'
    case 'guided_video':
      return 'Guided video'
    default:
      return 'Practice'
  }
}

export function resolveStepTitle(step: DailyRoutineStep): string {
  if (step.label) {
    return step.label
  }
  switch (step.modality) {
    case 'breathe':
      return getTechniqueById(step.techniqueId)?.name ?? 'Breathing'
    case 'yoga':
      return getYogaCourseById(step.courseId)?.name ?? 'Yoga'
    case 'listen': {
      const session = getBundledEssentialsCatalog().sessions.find((s) => s.id === step.soundTrackId)
      return session?.title ?? 'Meditate'
    }
    case 'walk':
      return `Walk · ${step.targetMinutes} min`
    case 'guided_video':
      return getGuidedVideoById(step.videoId)?.title ?? 'Guided video'
    default:
      return 'Practice'
  }
}

export function resolveStepMeta(step: DailyRoutineStep): string | null {
  const mins = stepMinutes(step)
  switch (step.modality) {
    case 'breathe': {
      const tech = getTechniqueById(step.techniqueId)
      const time = mins != null ? `${mins} min` : null
      if (tech?.timingLabel && time) {
        return `${tech.timingLabel} · ${time}`
      }
      return time
    }
    case 'yoga': {
      const course = getYogaCourseById(step.courseId)
      if (!course) {
        return mins != null ? `${mins} min` : null
      }
      return `${course.level} · ${course.duration_minutes} min`
    }
    case 'listen': {
      const session = getBundledEssentialsCatalog().sessions.find((s) => s.id === step.soundTrackId)
      return session?.durationLabel ?? (mins != null ? `${mins} min` : null)
    }
    case 'walk':
      return `${step.targetMinutes} min`
    case 'guided_video': {
      const video = getGuidedVideoById(step.videoId)
      return video?.durationLabel ?? (mins != null ? `${mins} min` : null)
    }
    default:
      return null
  }
}

const ORDER_SCORE: Record<DailyRoutineStep['modality'], number> = {
  breathe: 0,
  yoga: 1,
  guided_video: 1,
  walk: 2,
  listen: 3,
}

/** Suggest breath-first grammar; returns null when already sensible. */
export function suggestOrderedSteps(steps: DailyRoutineStep[]): DailyRoutineStep[] | null {
  if (steps.length < 2) {
    return null
  }
  const sorted = [...steps].sort((a, b) => ORDER_SCORE[a.modality] - ORDER_SCORE[b.modality])
  const same = sorted.every((s, i) => s === steps[i])
  return same ? null : sorted
}

export const DAILY_FLOW_MAX_STEPS = 8
export const DAILY_FLOW_SOFT_CAP = 6
