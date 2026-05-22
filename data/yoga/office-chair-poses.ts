import { POSE_MAP } from './normalized-loader'
import type { YogaPose } from '../yoga-types'

/**
 * Curated shortlist: seated poses suitable for an office chair (no floor, no standing).
 * Sourced from normalized_poses.json where category === "seated".
 */
export const OFFICE_CHAIR_POSE_SLUGS: readonly string[] = [
  'easy',
  'easy-twist',
  'easy-forward',
  'bound-angle',
  'bound-angle-forward',
  'bound-angle-ii',
  'butterfly',
  'butterfly-preparation',
  'seated-cat',
  'seated-cow',
  'seated-forward-bend',
  'seated-forward-bend-preparation',
  'marichi-i',
  'marichi-iii',
  'bharadvaja',
  'knee-pile-twist',
  'knee-pile-eagle',
  'knee-pile-eagle-forward',
  'knee-pile-forward',
  'hero-half',
  'seated-gate',
  'seated-gate-preparation',
  'thunderbolt-twist',
  'seated-on-heels-prayer',
] as const

const SLUG_SET = new Set(OFFICE_CHAIR_POSE_SLUGS)

export function isOfficeChairPose(slug: string): boolean {
  return SLUG_SET.has(slug)
}

/** Resolved poses that exist in the catalog and are beginner-friendly for desk use. */
export const OFFICE_CHAIR_POSES: YogaPose[] = OFFICE_CHAIR_POSE_SLUGS.map((slug) => POSE_MAP[slug])
  .filter((p): p is YogaPose => !!p && p.difficulty_rank <= 1 && !p.is_inversion)
  .sort((a, b) => a.english_name.localeCompare(b.english_name))

export const OFFICE_CHAIR_POSE_COUNT = OFFICE_CHAIR_POSES.length
