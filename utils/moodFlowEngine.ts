/**
 * Unified mood prescription: Mood Flow (primary) + quick session (secondary).
 */
import { effectIdForStep, getContentEffect } from '../data/contentEffects'
import type { AvoidWhen, ContentEffectProfile, EffectAxis } from '../data/contentEffects'
import { getHighStressMoodFlow, getMoodFlowById, getMoodFlowForPill } from '../data/moodFlows'
import type { MoodFlow } from '../data/moodFlows'
import type { DailyCheckin, PrimaryNeed } from '../redux/moodSlice'
import type { DailyRoutineStep } from '../data/resetProtocols'
import { checkinToMoodPill } from './homeMoodPills'
import type { HomeMoodPillId } from './homeMoodPills'
import { recommendFromMoodPill } from './wellnessRecommender'
import type { WellnessRecommendation } from './wellnessRecommender'

export type MoodPrescriptionInput = {
  checkin: Pick<DailyCheckin, 'mood' | 'energy' | 'stress' | 'primaryNeed'> & {
    /** When set (pill pick), preferred over inferred pill */
    pillId?: HomeMoodPillId
  }
  hour?: number
}

export type MoodPrescription = {
  flow: MoodFlow
  quick: WellnessRecommendation
  confidence: number
  /** Trainer why lines aligned with flow.steps */
  stepWhys: string[]
  pillId: HomeMoodPillId | 'high-stress'
}

const PILL_AXIS: Record<HomeMoodPillId, EffectAxis> = {
  calm: 'calm',
  tired: 'energy',
  anxious: 'stress_relief',
  focused: 'focus',
  sleepy: 'rest',
}

function activeAvoids(checkin: MoodPrescriptionInput['checkin'], hour: number): AvoidWhen[] {
  const avoids: AvoidWhen[] = []
  if (checkin.stress >= 8) {
    avoids.push('high_stress')
  }
  if (checkin.energy <= 3) {
    avoids.push('low_energy')
  }
  if (hour >= 20 || hour < 5) {
    avoids.push('pre_sleep')
  }
  return avoids
}

function stepViolatesAvoid(profile: ContentEffectProfile, avoids: AvoidWhen[]): boolean {
  if (!profile.avoidWhen?.length) {
    return false
  }
  return profile.avoidWhen.some((a) => avoids.includes(a))
}

function axisScore(profile: ContentEffectProfile, axis: EffectAxis): number {
  return profile.mental[axis] ?? 0
}

/** Score how well a curated flow matches the target pill under current rails. */
export function scoreMoodFlow(
  flow: MoodFlow,
  pillId: HomeMoodPillId | 'high-stress',
  avoids: AvoidWhen[]
): number {
  if (pillId === 'high-stress') {
    return flow.id === 'mood-high-stress' ? 100 : 0
  }
  const axis = PILL_AXIS[pillId]
  let score = flow.pillId === pillId ? 40 : 0
  for (const step of flow.steps) {
    const id = effectIdForStep(step)
    const profile = id ? getContentEffect(id) : undefined
    if (!profile) {
      score -= 50
      continue
    }
    if (stepViolatesAvoid(profile, avoids)) {
      score -= 30
      continue
    }
    score += axisScore(profile, axis) * 8
    if (avoids.includes('high_stress') && profile.intensity === 'activating') {
      score -= 20
    }
    if (avoids.includes('high_stress') && profile.intensity === 'gentle') {
      score += 4
    }
  }
  return score
}

export function resolveMoodFlowForCheckin(
  checkin: MoodPrescriptionInput['checkin'],
  hour: number = new Date().getHours()
): { flow: MoodFlow; pillId: HomeMoodPillId | 'high-stress' } {
  // High-stress acute path only when stress is truly high and no explicit pill was chosen
  if (checkin.stress >= 8 && checkin.pillId == null) {
    return { flow: getHighStressMoodFlow(), pillId: 'high-stress' }
  }
  const pillId = checkin.pillId ?? checkinToMoodPill(checkin as DailyCheckin)
  const avoids = activeAvoids(checkin, hour)
  const primary = getMoodFlowForPill(pillId)
  const scored = scoreMoodFlow(primary, pillId, avoids)
  // Soft guard: if curated primary somehow violates hard rails, still return it
  // (flows are hand-authored); scoring is for tests / future ranking.
  void scored
  return { flow: primary, pillId }
}

function quickFromStep(
  step: DailyRoutineStep | undefined,
  pillId: HomeMoodPillId
): WellnessRecommendation {
  if (step?.modality === 'breathe') {
    const profile = getContentEffect(step.techniqueId)
    return {
      title: step.label ?? 'Breathing reset',
      subtitle: profile?.why ?? `${Math.round(step.durationSec / 60)} min · quick start`,
      route: 'BreathingSession',
      params: { techniqueId: step.techniqueId, durationSec: step.durationSec },
    }
  }
  if (step?.modality === 'yoga') {
    const profile = getContentEffect(step.courseId)
    return {
      title: step.label ?? 'Yoga',
      subtitle: profile?.why ?? 'Guided class',
      route: 'GuidedSession',
      params: { courseId: step.courseId },
    }
  }
  return recommendFromMoodPill(pillId)
}

export function stepWhysForFlow(flow: MoodFlow): string[] {
  return flow.steps.map((step) => {
    const id = effectIdForStep(step)
    return (id && getContentEffect(id)?.why) || step.label || 'Next step'
  })
}

/**
 * Primary: Mood Flow stack. Secondary: quick single session (usually first breathe).
 */
export function getMoodPrescription(input: MoodPrescriptionInput): MoodPrescription {
  const hour = input.hour ?? new Date().getHours()
  const { flow, pillId } = resolveMoodFlowForCheckin(input.checkin, hour)
  const quickPill: HomeMoodPillId = pillId === 'high-stress' ? 'anxious' : pillId
  const quick = quickFromStep(flow.steps[0], quickPill)
  const avoids = activeAvoids(input.checkin, hour)
  const confidence = Math.min(1, Math.max(0.45, scoreMoodFlow(flow, pillId, avoids) / 100))

  return {
    flow,
    quick,
    confidence,
    stepWhys: stepWhysForFlow(flow),
    pillId,
  }
}

/** Map primary need (+ stress) when no pill id — used by full check-in finish. */
export function prescriptionFromNeed(
  primaryNeed: PrimaryNeed,
  stress: number,
  energy: number,
  mood: number,
  hour?: number
): MoodPrescription {
  return getMoodPrescription({
    checkin: { primaryNeed, stress, energy, mood },
    hour,
  })
}

export function assertMoodFlowProfilesComplete(
  flow: MoodFlow = getMoodFlowById('mood-calm')!
): string[] {
  const missing: string[] = []
  for (const step of flow.steps) {
    const id = effectIdForStep(step)
    if (!id || !getContentEffect(id)) {
      missing.push(id ?? JSON.stringify(step))
    }
  }
  return missing
}
