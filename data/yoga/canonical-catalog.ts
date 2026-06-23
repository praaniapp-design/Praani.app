import type { ImageSourcePropType } from 'react-native'
import { YOGA_IMAGES } from '../yoga-images'
import type { YogaBodyArea, YogaCourse } from '../yoga-types'

/**
 * Public catalog (~30): real yoga-class structure.
 * Standing + floor dominate; seated-only centering ≈3 sessions (~10%).
 */
export const CANONICAL_COURSE_IDS: readonly string[] = [
  // Class foundations — center, warm-up, standing
  'morning-flow',
  'energy-quick-8',
  'lunch-standing-10',
  'lunch-quick-8',
  'lunch-flow-15',
  'energy-sun-12',
  'energy-power-15',
  'travel-standing-10',
  'focus-center-8',
  'focus-balance-10',
  // Strength & standing peaks
  'strength-express-10',
  'strength-core-15',
  // Full class & flexibility
  'full-body-stretch',
  'flexibility-focus-15',
  'travel-full-20',
  // Hips & floor work (after standing)
  'hip-lunch-12',
  'hip-opener',
  'hip-sitters-15',
  // Spine & back (mostly floor / table)
  'spine-twist-12',
  'spine-desk-15',
  'spinal-express-8',
  'desk-shoulders-15',
  // Seated centering & breath (~10% of catalog)
  'calm-breath-10',
  'calm-evening-12',
  // Desk / chair (stay seated — no mat)
  'chair-professional-10',
  'chair-boardroom-6',
  'chair-workday-12',
  // Flagship desk classes (hand-crafted)
  'corporate-desk-8',
  'corporate-boardroom-6',
  'corporate-lunch-12',
  // Cool-down & evening
  'stress-relief-15',
  'decompress-8',
  'decompress-12',
  'sleep-evening-10',
  'sleep-deep-15',
  'evening-unwind',
] as const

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
    title: '10 min standing',
    subtitle: 'Mountain, fold, and downdog — like class warm-up',
    courseId: 'lunch-standing-10',
    accentColor: '#0D9488',
  },
  {
    id: 'flow-12',
    title: '12 min sun flow',
    subtitle: 'Light sun-salutation pattern on the mat',
    courseId: 'energy-sun-12',
    accentColor: '#5B4FCF',
  },
]

/** Daily routine — two standing-forward class steps. */
export const DAILY_MORNING_ROUTINE = {
  title: 'Morning class',
  subtitle: '2 steps · center, standing flow, then savasana (~22 min)',
  image: YOGA_IMAGES.programMorning as ImageSourcePropType,
  thumbnail_pose_slug: 'mountain',
  steps: [
    {
      order: 1,
      courseId: 'morning-flow',
      label: 'Step 1 — center, warm-up, and standing poses',
    },
    {
      order: 2,
      courseId: 'lunch-standing-10',
      label: 'Step 2 — standing flow and gentle fold',
    },
  ],
} as const

export const DAILY_EVENING_PICK = {
  courseId: 'evening-unwind',
  title: 'Evening cool-down',
  subtitle: 'Floor twists and savasana to end the day',
  image: YOGA_IMAGES.eveningWindDown as ImageSourcePropType,
} as const

/** Class-style display copy (phase tags replace workplace/desk language). */
export const COURSE_DISPLAY_OVERRIDES: Partial<
  Record<string, Pick<YogaCourse, 'name' | 'subtitle' | 'benefit_headline' | 'workplace_tag'>>
> = {
  'corporate-desk-8': {
    name: 'Shoulders Down',
    subtitle: 'Seated · 8 min',
    benefit_headline: 'Melt screen-day neck and shoulder tension.',
    workplace_tag: 'Seated release',
  },
  'corporate-boardroom-6': {
    name: 'The Six-Minute Reset',
    subtitle: 'Seated · 6 min',
    benefit_headline: 'Composure before you walk into the room.',
    workplace_tag: 'Seated calm',
  },
  'corporate-lunch-12': {
    name: 'Midday Fire',
    subtitle: 'Standing · 12 min',
    benefit_headline: 'Clean energy without breaking a sweat.',
    workplace_tag: 'Standing sequence',
  },
  'morning-flow': {
    name: 'First Light',
    subtitle: 'Full mini-class · 12 min',
    benefit_headline: 'Center, warm-up, standing sequence, and savasana.',
    workplace_tag: 'Class · opening & standing',
  },
  'energy-quick-8': {
    name: 'Quick standing wake-up',
    subtitle: 'Standing · 8 min',
    benefit_headline: 'Mountain, forward fold, downdog, and warrior — no chair.',
    workplace_tag: 'Standing sequence',
  },
  'lunch-standing-10': {
    name: 'Standing flow',
    subtitle: 'Standing · 10 min',
    benefit_headline: 'Classic standing poses linked with breath.',
    workplace_tag: 'Standing sequence',
  },
  'lunch-quick-8': {
    name: 'Express standing',
    subtitle: 'Standing · 8 min',
    benefit_headline: 'Short standing warm-up before floor or rest.',
    workplace_tag: 'Standing · express',
  },
  'lunch-flow-15': {
    name: 'Balanced hatha flow',
    subtitle: 'Standing + floor · 15 min',
    benefit_headline: 'Warriors, triangle, then child’s pose and savasana.',
    workplace_tag: 'Full mini-class',
  },
  'energy-sun-12': {
    name: 'Sun salutation flow',
    subtitle: 'Standing flow · 12 min',
    benefit_headline: 'Plank, updog, downdog, warrior — gentle sun sequence.',
    workplace_tag: 'Standing · sun salutation',
  },
  'energy-power-15': {
    name: 'Power standing flow',
    subtitle: 'Standing · 15 min',
    benefit_headline: 'Lunges, warriors, and chair pose — build heat on the feet.',
    workplace_tag: 'Standing · peak',
  },
  'travel-standing-10': {
    name: 'Travel standing reset',
    subtitle: 'Standing · 10 min',
    benefit_headline: 'Stretch hips and spine after sitting — on your feet first.',
    workplace_tag: 'Standing sequence',
  },
  'focus-center-8': {
    name: 'Grounded standing',
    subtitle: 'Standing · 8 min',
    benefit_headline: 'Mountain and tree — find balance before floor work.',
    workplace_tag: 'Standing · balance',
  },
  'focus-balance-10': {
    name: 'Balance & focus',
    subtitle: 'Standing · 10 min',
    benefit_headline: 'Tree, warrior II, and triangle with optional wall support.',
    workplace_tag: 'Standing · balance',
  },
  'strength-express-10': {
    name: 'Core & standing strength',
    subtitle: 'Standing + plank · 10 min',
    benefit_headline: 'Chair pose, plank, and downdog — posture builders.',
    workplace_tag: 'Standing · strength',
  },
  'strength-core-15': {
    name: 'Core flow',
    subtitle: 'Floor + plank · 15 min',
    benefit_headline: 'Supported plank and core after standing warm-up.',
    workplace_tag: 'Strength block',
  },
  'full-body-stretch': {
    name: 'The Full Sweep',
    subtitle: 'Standing → floor · 30 min',
    benefit_headline: 'Warm-up through warriors, hips on the mat, savasana.',
    workplace_tag: 'Full class',
  },
  'flexibility-focus-15': {
    name: 'Open Lines',
    subtitle: 'Standing + floor · 15 min',
    benefit_headline: 'Forward fold, triangle, warrior, then seated fold.',
    workplace_tag: 'Standing then floor',
  },
  'travel-full-20': {
    name: 'Full body flow',
    subtitle: 'Standing → floor · 20 min',
    benefit_headline: 'Travel-friendly class from mountain to savasana.',
    workplace_tag: 'Full mini-class',
  },
  'hip-lunch-12': {
    name: 'Hip opening flow',
    subtitle: 'Standing → floor · 12 min',
    benefit_headline: 'Lunge and downdog lead into pigeon and rest.',
    workplace_tag: 'Floor · hips',
  },
  'hip-opener': {
    name: 'Undo the Chair',
    subtitle: 'Standing → floor · 20 min',
    benefit_headline: 'Warriors and lunges, then bound angle and pigeon.',
    workplace_tag: 'Floor · hips',
  },
  'hip-sitters-15': {
    name: 'Hips & lower back',
    subtitle: 'Floor · 15 min',
    benefit_headline: 'Floor hip openers after optional standing entry.',
    workplace_tag: 'Floor · hips',
  },
  'spine-twist-12': {
    name: 'Twists & spine',
    subtitle: 'Floor · 12 min',
    benefit_headline: 'Supine and seated twists to release the back.',
    workplace_tag: 'Floor · twists',
  },
  'spine-desk-15': {
    name: 'Spine mobility flow',
    subtitle: 'Table + floor · 15 min',
    benefit_headline: 'Cat-cow warm-up, twists, and gentle extension.',
    workplace_tag: 'Warm-up → twists',
  },
  'spinal-express-8': {
    name: 'Quick spine warm-up',
    subtitle: 'Table · 8 min',
    benefit_headline: 'Cat-cow and twists — typical class warm-up block.',
    workplace_tag: 'Warm-up',
  },
  'desk-shoulders-15': {
    name: 'Heart opener',
    subtitle: 'Floor · 15 min',
    benefit_headline: 'Sphinx and bridge — gentle backbend after standing.',
    workplace_tag: 'Floor · backbend',
  },
  'calm-breath-10': {
    name: 'Breath & centering',
    subtitle: 'Seated · 10 min',
    benefit_headline: 'Traditional seated opening — easy pose and steady breath.',
    workplace_tag: 'Class · centering (seated)',
  },
  'calm-evening-12': {
    name: 'Quiet close',
    subtitle: 'Seated → savasana · 12 min',
    benefit_headline: 'Gentle seated folds, then relaxation on the mat.',
    workplace_tag: 'Cool-down',
  },
  'stress-relief-15': {
    name: 'Pressure Valve',
    subtitle: 'Floor · 15 min',
    benefit_headline: 'Child’s pose and long holds before savasana.',
    workplace_tag: 'Floor · restorative',
  },
  'decompress-8': {
    name: 'Quick floor rest',
    subtitle: 'Floor · 8 min',
    benefit_headline: 'Twists and legs-up — class cool-down in minutes.',
    workplace_tag: 'Cool-down',
  },
  'decompress-12': {
    name: 'Nervous system rest',
    subtitle: 'Floor · 12 min',
    benefit_headline: 'Supine twists and blissful baby before savasana.',
    workplace_tag: 'Cool-down',
  },
  'sleep-evening-10': {
    name: 'Evening stretch',
    subtitle: 'Floor · 10 min',
    benefit_headline: 'Hip openers and twists lying down.',
    workplace_tag: 'Evening · floor',
  },
  'sleep-deep-15': {
    name: 'Bedtime yoga',
    subtitle: 'Floor · 15 min',
    benefit_headline: 'Bound angle, butterfly, and long savasana.',
    workplace_tag: 'Evening · restorative',
  },
  'evening-unwind': {
    name: 'Lights Down',
    subtitle: 'Seated → savasana · 12 min',
    benefit_headline: 'End class the traditional way — seated then corpse pose.',
    workplace_tag: 'Final relaxation',
  },
  'chair-professional-10': {
    name: 'Desk yoga reset',
    subtitle: 'Seated · 10 min · no mat',
    benefit_headline: 'Reset posture and breath without leaving your chair.',
    workplace_tag: 'At your chair',
  },
  'chair-boardroom-6': {
    name: 'Quick seated calm',
    subtitle: 'Seated · 5 min · before a call',
    benefit_headline: 'Steady nerves while seated — discreet and simple.',
    workplace_tag: 'Pre-meeting',
  },
  'chair-workday-12': {
    name: 'Desk yoga flow',
    subtitle: 'Seated · 12 min · full chair sequence',
    benefit_headline: 'Hips, spine, and shoulders — all from your chair.',
    workplace_tag: 'Lunch at desk',
  },
}

/** Flagship desk sessions — always loadable for direct navigation. */
export const DESK_SESSION_COURSE_IDS: readonly string[] = [
  'chair-professional-10',
  'chair-boardroom-6',
  'chair-workday-12',
] as const

const WORKPLACE_JARGON =
  /boardroom|executive|desk|office|meeting|chair at|keyboard|workplace|professional flow|sitters/i

export function isCanonicalCourseId(id: string): boolean {
  return (CANONICAL_COURSE_IDS as readonly string[]).includes(id)
}

export function applyCourseDisplayOverrides(course: YogaCourse): YogaCourse {
  const patch = COURSE_DISPLAY_OVERRIDES[course.id]
  if (!patch) {
    if (WORKPLACE_JARGON.test(course.name + (course.workplace_tag ?? ''))) {
      return {
        ...course,
        name: course.benefit_headline.slice(0, 48) || course.focus,
        subtitle: `${course.level} · ${course.duration_minutes} min`,
        workplace_tag: course.collection_id.includes('sleep') ? 'Evening practice' : 'Yoga class',
      }
    }
    return course
  }
  return { ...course, ...patch }
}

export function toPublicCourse(course: YogaCourse): YogaCourse | null {
  if (!isCanonicalCourseId(course.id)) {
    return null
  }
  return applyCourseDisplayOverrides(course)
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
  'chair-professional-10',
  'morning-flow',
  'lunch-standing-10',
  'energy-sun-12',
  'hip-lunch-12',
  'full-body-stretch',
  'calm-breath-10',
] as const

export const DAILY_ROUTINE_IDS: readonly string[] = [
  'morning-flow',
  'lunch-standing-10',
  'evening-unwind',
  'decompress-8',
] as const
