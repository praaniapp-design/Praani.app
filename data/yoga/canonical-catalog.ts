import type { ImageSourcePropType } from 'react-native'
import { YOGA_IMAGES } from '../yoga-images'
import type { YogaBodyArea, YogaCourse } from '../yoga-types'
import { STUDIO_SESSION_IDS } from './studio-library'

/** Public studio catalog — 16 hand-reviewed home sessions. */
export const CANONICAL_COURSE_IDS: readonly string[] = STUDIO_SESSION_IDS

/** Chair and standing desk moves (D1–D10). Free on the daily hub. Not mat classes. */
export { DESK_SESSION_COURSE_IDS } from './voice/deskPractice'

export type YogaTimeBucket = '5' | '10' | '15' | '20'

export const YOGA_TIME_BUCKETS: { id: YogaTimeBucket; label: string; maxMinutes: number }[] = [
  { id: '5', label: '5 min', maxMinutes: 6 },
  { id: '10', label: '10 min', maxMinutes: 12 },
  { id: '15', label: '15 min', maxMinutes: 18 },
  { id: '20', label: '15+ min', maxMinutes: 99 },
]

export type YogaQuickStartPreset = {
  id: string
  title: string
  subtitle: string
  courseId: string
  accentColor: string
}

export const YOGA_QUICK_START_PRESETS: YogaQuickStartPreset[] = [
  {
    id: 'standing-10',
    title: 'Standing flow',
    subtitle: 'Classic standing poses linked with your breath',
    courseId: 'lunch-standing-10',
    accentColor: '#2E5E4E',
  },
  {
    id: 'flow-12',
    title: 'Gentle sun flow',
    subtitle: 'Partial sun salutation on the mat',
    courseId: 'energy-sun-12',
    accentColor: '#2E5E4E',
  },
]

export const DAILY_MORNING_ROUTINE = {
  title: 'Morning class',
  subtitle: '2 steps · wake-up and standing flow (~22 min)',
  image: YOGA_IMAGES.programMorning as ImageSourcePropType,
  thumbnail_pose_slug: 'mountain',
  steps: [
    {
      order: 1,
      courseId: 'morning-flow',
      label: 'Step 1 — Morning wake-up',
    },
    {
      order: 2,
      courseId: 'lunch-standing-10',
      label: 'Step 2 — Standing flow',
    },
  ],
} as const

export const DAILY_EVENING_PICK = {
  courseId: 'evening-unwind',
  title: 'Evening unwind',
  subtitle: 'Floor stretches and rest to release the day',
  image: YOGA_IMAGES.eveningWindDown as ImageSourcePropType,
} as const

export function isCanonicalCourseId(id: string): boolean {
  return (CANONICAL_COURSE_IDS as readonly string[]).includes(id)
}

/** Studio sessions ship with final copy — no override layer. */
export function applyCourseDisplayOverrides(course: YogaCourse): YogaCourse {
  return course
}

export function toPublicCourse(course: YogaCourse): YogaCourse | null {
  if (!isCanonicalCourseId(course.id)) {
    return null
  }
  return course
}

export function filterPublicCourses(courses: YogaCourse[]): YogaCourse[] {
  return courses
    .map(toPublicCourse)
    .filter((c): c is YogaCourse => c != null)
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function getCoursesByTimeBucket(
  courses: YogaCourse[],
  bucket: YogaTimeBucket
): YogaCourse[] {
  const rule = YOGA_TIME_BUCKETS.find((b) => b.id === bucket)
  if (!rule) {
    return []
  }
  return courses.filter((c) => {
    const m = c.duration_minutes
    if (bucket === '5') {
      return m <= rule.maxMinutes
    }
    if (bucket === '10') {
      return m > 6 && m <= rule.maxMinutes
    }
    if (bucket === '15') {
      return m > 12 && m <= rule.maxMinutes
    }
    return m > 18
  })
}

export function getCoursesByBodyArea(courses: YogaCourse[], area: YogaBodyArea): YogaCourse[] {
  return courses.filter((c) => c.body_areas?.includes(area))
}

export const START_HERE_IDS: readonly string[] = [
  'morning-flow',
  'energy-quick-8',
  'lunch-standing-10',
  'calm-breath-10',
  'hip-lunch-12',
  'evening-unwind',
] as const

export const DAILY_ROUTINE_IDS: readonly string[] = [
  'morning-flow',
  'lunch-standing-10',
  'evening-unwind',
  'decompress-8',
] as const
