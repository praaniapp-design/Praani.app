import { bridgePoseSequence } from '../data/yoga/pose-graph'
import { FOUNDATION_SLUGS, POSE_MAP, SAVASANA_SLUG } from '../data/yoga/normalized-loader'
import {
  holdForPose,
  restBetweenPosesForSession,
  savasanaSeconds,
} from '../data/yoga/duration-policy'
import { COLLECTION_BY_ID } from '../data/yoga/collections'
import type {
  ScheduledPose,
  SequenceGenerationConfig,
  SessionKind,
  YogaPose,
} from '../data/yoga-types'

const COLLECTION_CATEGORY_HINTS: Record<string, string[]> = {
  'chair-at-desk': ['seated'],
  'desk-recovery': ['seated', 'arm_leg_support'],
  'pre-meeting-calm': ['seated'],
  'lunch-reset': ['standing', 'arm_leg_support'],
  'post-meeting-decompress': ['seated', 'supine'],
  'executive-focus': ['standing'],
  'hip-lower-back': ['seated', 'standing', 'supine'],
  'spinal-mobility': ['arm_leg_support', 'supine', 'prone'],
  'strength-posture': ['standing', 'arm_leg_support'],
  'energy-boost': ['standing', 'arm_leg_support'],
  'sleep-wind-down': ['seated', 'supine'],
  'travel-recovery': ['supine', 'standing'],
  'advanced-optional': ['standing', 'arm_balance_and_inversion'],
}

function poseAllowed(p: YogaPose, cfg: SequenceGenerationConfig): boolean {
  if (p.difficulty_rank > cfg.difficultyRank) {
    return false
  }
  if (p.is_inversion && (cfg.durationMinutes < 20 || cfg.difficultyRank < 2)) {
    return false
  }
  if (cfg.categories?.length && !cfg.categories.includes(p.category)) {
    return false
  }
  if (cfg.collectionId) {
    const hints = COLLECTION_CATEGORY_HINTS[cfg.collectionId]
    if (hints?.length && !hints.includes(p.category)) {
      return false
    }
  }
  return true
}

export function insertNeutralBetweenBackbends(slugs: string[]): string[] {
  const child = 'child'
  const downdog = 'downward-dog'
  if (!POSE_MAP[child] || !POSE_MAP[downdog]) {
    return slugs
  }

  const out: string[] = []
  for (const slug of slugs) {
    const prev = out[out.length - 1]
    const prevPose = prev ? POSE_MAP[prev] : undefined
    const cur = POSE_MAP[slug]
    if (prevPose?.is_backbend && cur?.is_backbend) {
      const spacer = prevPose.posture_family === 'sun_salutation' ? downdog : child
      if (out[out.length - 1] !== spacer) {
        out.push(spacer)
      }
    }
    out.push(slug)
  }
  return out
}

export function generateSequence(cfg: SequenceGenerationConfig): {
  sequence: ScheduledPose[]
  restBetweenPoses: number
  colorAccent: string
  title: string
} {
  const foundation = FOUNDATION_SLUGS.filter((s) => {
    const p = POSE_MAP[s]
    return p && poseAllowed(p, cfg)
  })

  const bridged = insertNeutralBetweenBackbends(
    bridgePoseSequence(foundation, {
      maxDepth: 5,
      preferMainPoses: true,
      maxDifficultyRank: cfg.difficultyRank,
    })
  )

  const sessionKind: SessionKind =
    cfg.sessionKind ??
    (cfg.durationMinutes <= 8 ? 'express' : cfg.durationMinutes >= 25 ? 'deep' : 'standard')
  const restBetweenPoses = restBetweenPosesForSession(sessionKind, cfg.difficultyRank)
  const totalBudget = cfg.durationMinutes * 60
  const savSec = savasanaSeconds(totalBudget, sessionKind)

  let remaining = totalBudget - savSec
  const sequence: ScheduledPose[] = []

  for (const slug of bridged) {
    if (remaining <= 0) {
      break
    }
    const pose = POSE_MAP[slug]
    if (!pose) {
      continue
    }
    const dur = holdForPose(slug, remaining, {
      sessionKind,
      totalBudgetSeconds: totalBudget,
    })
    if (dur >= 12) {
      sequence.push({
        pose_slug: slug,
        duration_seconds: dur,
      })
      remaining -= dur
    }
  }

  sequence.push({
    pose_slug: SAVASANA_SLUG,
    duration_seconds: Math.min(savSec, remaining + savSec),
    transition_note: 'Final rest — let the body integrate.',
  })

  const collectionTitle = cfg.collectionId ? COLLECTION_BY_ID[cfg.collectionId]?.title : undefined

  return {
    sequence,
    restBetweenPoses,
    colorAccent: cfg.collectionId
      ? COLLECTION_BY_ID[cfg.collectionId]?.color_accent ?? '#2563EB'
      : '#2563EB',
    title: collectionTitle
      ? `${collectionTitle} · ${cfg.durationMinutes} min`
      : `${cfg.durationMinutes}-Min Guided Flow`,
  }
}
