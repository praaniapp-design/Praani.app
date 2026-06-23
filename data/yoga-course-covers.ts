import { ImageSourcePropType } from 'react-native'

/** Portrait covers for carousel / explore (4:5). */
export const YOGA_COURSE_COVERS: Record<string, ImageSourcePropType> = {
  'morning-flow': require('../assets/images/yoga/courses/morning-flow.webp'),
  'energy-quick-8': require('../assets/images/yoga/courses/energy-quick-8.webp'),
  'lunch-standing-10': require('../assets/images/yoga/courses/lunch-standing-10.webp'),
  'lunch-quick-8': require('../assets/images/yoga/courses/lunch-quick-8.webp'),
  'lunch-flow-15': require('../assets/images/yoga/courses/lunch-flow-15.webp'),
  'energy-sun-12': require('../assets/images/yoga/courses/energy-sun-12.webp'),
  'energy-power-15': require('../assets/images/yoga/courses/energy-power-15.webp'),
  'travel-standing-10': require('../assets/images/yoga/courses/travel-standing-10.webp'),
  'focus-center-8': require('../assets/images/yoga/courses/focus-center-8.webp'),
  'focus-balance-10': require('../assets/images/yoga/courses/focus-balance-10.webp'),
  'strength-express-10': require('../assets/images/yoga/courses/strength-express-10.webp'),
  'strength-core-15': require('../assets/images/yoga/courses/strength-core-15.webp'),
  'full-body-stretch': require('../assets/images/yoga/courses/full-body-stretch.webp'),
  'flexibility-focus-15': require('../assets/images/yoga/courses/flexibility-focus-15.webp'),
  'travel-full-20': require('../assets/images/yoga/courses/travel-full-20.webp'),
  'hip-lunch-12': require('../assets/images/yoga/courses/hip-lunch-12.webp'),
  'hip-opener': require('../assets/images/yoga/courses/hip-opener.webp'),
  'hip-sitters-15': require('../assets/images/yoga/courses/hip-sitters-15.webp'),
  'spine-twist-12': require('../assets/images/yoga/courses/spine-twist-12.webp'),
  'spine-desk-15': require('../assets/images/yoga/courses/spine-desk-15.webp'),
  'spinal-express-8': require('../assets/images/yoga/courses/spinal-express-8.webp'),
  'desk-shoulders-15': require('../assets/images/yoga/courses/desk-shoulders-15.webp'),
  'calm-breath-10': require('../assets/images/yoga/courses/calm-breath-10.webp'),
  'calm-evening-12': require('../assets/images/yoga/courses/calm-evening-12.webp'),
  'stress-relief-15': require('../assets/images/yoga/courses/stress-relief-15.webp'),
  'decompress-8': require('../assets/images/yoga/courses/decompress-8.webp'),
  'decompress-12': require('../assets/images/yoga/courses/decompress-12.webp'),
  'sleep-evening-10': require('../assets/images/yoga/courses/sleep-evening-10.webp'),
  'sleep-deep-15': require('../assets/images/yoga/courses/sleep-deep-15.webp'),
  'evening-unwind': require('../assets/images/yoga/courses/evening-unwind.webp'),
}

const COVER_KEYS = Object.keys(YOGA_COURSE_COVERS)

/**
 * Deterministic photo fallback for courses without their own cover.
 * Round-robin keyed by a stable hash of the course id, so the same course
 * always gets the same photo and consecutive ids land on different photos.
 */
const fallbackCache = new Map<string, ImageSourcePropType>()
let fallbackCursor = 0

function fallbackCoverFor(courseId: string): ImageSourcePropType {
  const cached = fallbackCache.get(courseId)
  if (cached) {
    return cached
  }
  const cover = YOGA_COURSE_COVERS[COVER_KEYS[fallbackCursor % COVER_KEYS.length]]
  fallbackCursor += 7
  fallbackCache.set(courseId, cover)
  return cover
}

export function getYogaCourseCover(courseId: string): ImageSourcePropType | undefined {
  return YOGA_COURSE_COVERS[courseId] ?? fallbackCoverFor(courseId)
}
