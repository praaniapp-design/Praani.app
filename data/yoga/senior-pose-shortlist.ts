/** Poses used in gentle hatha class sessions (standing-first, not office-chair). */
export const SENIOR_POSE_SLUGS: readonly string[] = [
  'mountain',
  'forward-bend',
  'forward-bend-half-way',
  'downward-dog',
  'downward-dog-bent-knees',
  'cat',
  'dog',
  'child',
  'corpse',
  'warrior-i',
  'warrior-ii',
  'triangle',
  'tree',
  'chair',
  'lunge-crescent',
  'plank',
  'upward-dog',
  'sphinx',
  'bridge',
  'bridge-preparation',
  'supine-spinal-twist',
  'supine-pigeon',
  'bound-angle',
  'butterfly',
  'blissful-baby',
  'seated-forward-bend',
  'easy',
  'easy-forward',
  'easy-twist',
  'pigeon',
] as const

const SENIOR_SET = new Set<string>(SENIOR_POSE_SLUGS)

export function isSeniorPoseSlug(slug: string): boolean {
  return SENIOR_SET.has(slug)
}
