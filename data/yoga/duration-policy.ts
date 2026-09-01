import { POSE_MAP, SAVASANA_SLUG } from './normalized-loader'
import type { SessionKind, YogaPose } from '../yoga-types'

const BALANCE_SLUGS = new Set([
  'tree',
  'warrior-iii',
  'half-moon',
  'half-moon-revolved',
  'eagle',
  'chair',
  'awkward',
])

export interface DurationPolicyOptions {
  sessionKind?: SessionKind
  totalBudgetSeconds?: number
  /** Slightly longer holds for beginner / senior-friendly recipes. */
  seniorFriendly?: boolean
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}

function kindScale(sessionKind: SessionKind): number {
  if (sessionKind === 'express') {
    return 0.75
  }
  if (sessionKind === 'deep') {
    return 1.15
  }
  return 1
}

/** Trainer hold range for a pose (seconds), before budget clamping. */
export function baseHoldSeconds(
  pose: YogaPose,
  sessionKind: SessionKind = 'standard',
  seniorFriendly = false
): number {
  if (pose.slug === SAVASANA_SLUG) {
    return 90
  }
  if (pose.is_transition) {
    return 18
  }
  /** Centering pose — short hold for beginners, not a long sit. */
  if (pose.slug === 'easy') {
    return seniorFriendly ? 35 : 32
  }

  let min = 35
  let max = 50

  if (pose.posture_family === 'restorative' || pose.posture_family === 'neutral') {
    min = 75
    max = 120
  } else if (pose.posture_family === 'warmup') {
    min = 25
    max = 40
  } else if (pose.category === 'seated') {
    min = 50
    max = 90
  } else if (pose.category === 'standing') {
    min = 40
    max = 55
  } else if (pose.category === 'supine' || pose.category === 'prone') {
    min = 45
    max = 75
  } else if (pose.category === 'arm_balance_and_inversion' || pose.is_inversion) {
    min = 25
    max = 40
  }

  if (BALANCE_SLUGS.has(pose.slug) || pose.posture_family === 'balance') {
    min = 30
    max = 45
  }

  const mid = (min + max) / 2
  let hold = mid * kindScale(sessionKind)
  if (seniorFriendly) {
    hold *= 1.12
  }
  return Math.round(clamp(hold, min, max))
}

export function restBetweenPosesForSession(
  sessionKind: SessionKind = 'standard',
  difficultyRank: 0 | 1 | 2 = 0
): number {
  if (sessionKind === 'express') {
    return 4
  }
  if (difficultyRank >= 2) {
    return 5
  }
  if (sessionKind === 'deep') {
    return 8
  }
  return 6
}

export function savasanaSeconds(
  totalBudgetSeconds: number,
  sessionKind: SessionKind = 'standard'
): number {
  const pct = sessionKind === 'express' ? 0.1 : sessionKind === 'deep' ? 0.14 : 0.12
  return clamp(Math.round(totalBudgetSeconds * pct), 60, 180)
}

/** Resolve hold for one pose within remaining session budget. */
export function holdForPose(
  slug: string,
  remainingSeconds: number,
  options: DurationPolicyOptions = {}
): number {
  const pose = POSE_MAP[slug]
  if (!pose) {
    return Math.min(20, remainingSeconds)
  }
  const kind = options.sessionKind ?? 'standard'
  if (slug === SAVASANA_SLUG && options.totalBudgetSeconds) {
    return Math.min(savasanaSeconds(options.totalBudgetSeconds, kind), remainingSeconds)
  }
  const base = baseHoldSeconds(pose, kind, options.seniorFriendly)
  return Math.min(base, remainingSeconds)
}

/** Estimate total seconds for a schedule including rests between poses. */
export function estimateSessionSeconds(
  scheduled: { pose_slug: string; duration_seconds: number }[],
  restBetweenPoses: number
): number {
  if (scheduled.length === 0) {
    return 0
  }
  const poseTime = scheduled.reduce((s, p) => s + p.duration_seconds, 0)
  const rests = Math.max(0, scheduled.length - 1) * restBetweenPoses
  return poseTime + rests
}
