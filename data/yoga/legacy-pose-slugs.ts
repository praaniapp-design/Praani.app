/** Maps legacy numeric pose ids (pre–Pocket Yoga catalog) to normalized slugs. */
export const LEGACY_POSE_SLUG: Record<number, string> = {
  1: 'forward-bend',
  2: 'bound-angle',
  3: 'cat',
  4: 'child',
  5: 'butterfly',
  8: 'dog',
  16: 'downward-dog',
  17: 'easy',
  27: 'mountain',
  36: 'seated-forward-bend',
  41: 'tree',
  46: 'warrior-i',
  60: 'supine-pigeon',
  61: 'forward-bend-half-way',
  62: 'lunge-crescent',
  63: 'plank',
  64: 'four-limbed-staff',
  65: 'upward-dog',
  66: 'warrior-ii',
  67: 'warrior-iii',
  68: 'triangle',
  69: 'chair',
  70: 'warrior-ii-forward-arm-forward',
  71: 'lunge-crescent',
  72: 'pigeon',
  73: 'marichi-iii',
  74: 'bridge',
  75: 'supine-spinal-twist',
  76: 'blissful-baby',
  77: 'shoulderstand-supported',
  78: 'sphinx',
  79: 'corpse',
}

export function legacyPoseIdToSlug(poseId: number): string | undefined {
  return LEGACY_POSE_SLUG[poseId]
}
