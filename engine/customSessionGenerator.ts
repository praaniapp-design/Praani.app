import { CUSTOM_SESSION_TEMPLATES } from '../data/yoga/custom-session-templates'
import type {
  CustomSessionIntent,
  CustomSessionPhaseTemplate,
} from '../data/yoga/custom-session-templates'
import { POSE_MAP, SAVASANA_SLUG } from '../data/yoga/normalized-loader'
import {
  holdForPose,
  restBetweenPosesForSession,
  savasanaSeconds,
} from '../data/yoga/duration-policy'
import type { DifficultyRank, ScheduledPose, SessionKind } from '../data/yoga-types'

export interface CustomSessionConfig {
  intent: CustomSessionIntent
  durationMinutes: 8 | 15 | 20
  difficultyRank: DifficultyRank
}

export interface CustomSessionPhasePreview {
  label: string
  description: string
  poses: { slug: string; name: string; seconds?: number }[]
}

export interface CustomSessionPlan {
  sequence: ScheduledPose[]
  restBetweenPoses: number
  colorAccent: string
  title: string
  subtitle: string
  phases: CustomSessionPhasePreview[]
}

function poseAllowed(slug: string, cfg: CustomSessionConfig): boolean {
  const pose = POSE_MAP[slug]
  if (!pose) {
    return false
  }
  if (pose.difficulty_rank > cfg.difficultyRank) {
    return false
  }
  if (pose.is_inversion && (cfg.durationMinutes < 20 || cfg.difficultyRank < 2)) {
    return false
  }
  return true
}

function slugsForPhase(phase: CustomSessionPhaseTemplate, cfg: CustomSessionConfig): string[] {
  const buckets: string[][] = [phase.core]
  if (cfg.durationMinutes >= 15 && phase.optional?.length) {
    buckets.push(phase.optional)
  }
  if (cfg.durationMinutes >= 20 && phase.deep?.length) {
    buckets.push(phase.deep)
  }
  const out: string[] = []
  for (const group of buckets) {
    for (const slug of group) {
      if (poseAllowed(slug, cfg) && !out.includes(slug)) {
        out.push(slug)
      }
    }
  }
  return out
}

function resolveSlugPlan(
  cfg: CustomSessionConfig
): { phase: CustomSessionPhaseTemplate; slugs: string[] }[] {
  const template = CUSTOM_SESSION_TEMPLATES[cfg.intent]
  return template.phases
    .map((phase) => ({ phase, slugs: slugsForPhase(phase, cfg) }))
    .filter((row) => row.slugs.length > 0)
}

function sessionKindFor(minutes: number): SessionKind {
  if (minutes <= 8) {
    return 'express'
  }
  if (minutes >= 20) {
    return 'deep'
  }
  return 'standard'
}

export function buildCustomSessionPlan(cfg: CustomSessionConfig): CustomSessionPlan {
  const template = CUSTOM_SESSION_TEMPLATES[cfg.intent]
  const sessionKind = sessionKindFor(cfg.durationMinutes)
  const restBetweenPoses = restBetweenPosesForSession(sessionKind, cfg.difficultyRank)
  const totalBudget = cfg.durationMinutes * 60
  const savSec = savasanaSeconds(totalBudget, sessionKind)
  let remaining = totalBudget - savSec

  const phasePlan = resolveSlugPlan(cfg)
  const sequence: ScheduledPose[] = []
  const phases: CustomSessionPhasePreview[] = []

  for (const { phase, slugs } of phasePlan) {
    const phasePoses: CustomSessionPhasePreview['poses'] = []
    let isFirstInPhase = true

    for (const slug of slugs) {
      if (remaining <= 0) {
        break
      }
      const dur = holdForPose(slug, remaining, {
        sessionKind,
        totalBudgetSeconds: totalBudget,
        seniorFriendly: cfg.difficultyRank === 0,
      })
      if (dur < 12) {
        continue
      }

      sequence.push({
        pose_slug: slug,
        duration_seconds: dur,
        ...(isFirstInPhase ? { transition_note: phase.description } : {}),
      })
      phasePoses.push({
        slug,
        name: POSE_MAP[slug]?.english_name ?? slug,
        seconds: dur,
      })
      remaining -= dur
      isFirstInPhase = false
    }

    if (phasePoses.length > 0) {
      phases.push({
        label: phase.label,
        description: phase.description,
        poses: phasePoses,
      })
    }
  }

  sequence.push({
    pose_slug: SAVASANA_SLUG,
    duration_seconds: Math.min(savSec, remaining + savSec),
    transition_note: 'Final rest — let the body integrate.',
  })

  const intensityLabel = cfg.difficultyRank === 0 ? 'Gentle' : 'Regular'
  const title = `${template.title} · ${cfg.durationMinutes} min`
  const subtitle = `${intensityLabel} · ${template.tagline}`

  return {
    sequence,
    restBetweenPoses,
    colorAccent: template.colorAccent,
    title,
    subtitle,
    phases,
  }
}
