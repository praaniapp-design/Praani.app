import type { YogaBodyArea, YogaCourse, YogaHubTag } from '../yoga-types'
import { COLLECTION_BY_ID } from './collections'
import { DAILY_MORNING_ROUTINE, START_HERE_IDS } from './canonical-catalog'

export type YogaHubSectionId =
  | 'start_here'
  | 'morning'
  | 'standing_flow'
  | 'floor_work'
  | 'express'
  | 'neck_shoulders'
  | 'back_spine'
  | 'hips_lower_back'
  | 'wrists_arms'
  | 'full_body'

export const BODY_AREA_LABELS: Record<YogaBodyArea, string> = {
  neck_shoulders: 'Neck & shoulders',
  back_spine: 'Back & spine',
  hips_lower_back: 'Hips & lower back',
  wrists_arms: 'Wrists & arms',
  full_body: 'Full body',
}

export const MORNING_ROUTINE = {
  title: DAILY_MORNING_ROUTINE.title,
  subtitle: DAILY_MORNING_ROUTINE.subtitle,
  image: DAILY_MORNING_ROUTINE.image,
  thumbnail_pose_slug: DAILY_MORNING_ROUTINE.thumbnail_pose_slug,
  steps: DAILY_MORNING_ROUTINE.steps.map((s) => ({
    order: s.order,
    courseId: s.courseId,
    label: s.label,
  })),
} as const

export const START_HERE_COURSE_IDS = START_HERE_IDS

export const MORNING_COURSE_IDS = [
  'morning-flow',
  'energy-sun-12',
  'energy-quick-8',
  'lunch-quick-8',
  'lunch-standing-10',
  'lunch-flow-15',
] as const

/** Standing-heavy sessions (typical class middle block). */
export const STANDING_FLOW_COURSE_IDS = [
  'lunch-flow-15',
  'energy-sun-12',
  'energy-power-15',
  'travel-standing-10',
  'focus-balance-10',
  'focus-center-8',
] as const

/** Floor, twists, hips, savasana — class closing chapters. */
export const FLOOR_WORK_COURSE_IDS = [
  'hip-lunch-12',
  'hip-opener',
  'spine-twist-12',
  'stress-relief-15',
  'evening-unwind',
  'sleep-deep-15',
] as const

export const BODY_AREA_COURSE_IDS: Record<YogaBodyArea, readonly string[]> = {
  neck_shoulders: [
    'desk-shoulders-15',
    'flexibility-focus-15',
    'morning-flow',
    'spinal-express-8',
    'focus-center-8',
  ],
  back_spine: [
    'spine-twist-12',
    'spine-desk-15',
    'spinal-express-8',
    'desk-shoulders-15',
    'stress-relief-15',
    'decompress-12',
  ],
  hips_lower_back: [
    'hip-sitters-15',
    'hip-lunch-12',
    'hip-opener',
    'lunch-flow-15',
    'travel-full-20',
  ],
  wrists_arms: ['strength-core-15', 'strength-express-10', 'full-body-stretch', 'energy-sun-12'],
  full_body: [
    'full-body-stretch',
    'travel-full-20',
    'lunch-flow-15',
    'morning-flow',
    'energy-sun-12',
    'hip-lunch-12',
  ],
}

export const EXPRESS_COURSE_IDS = [
  'energy-quick-8',
  'lunch-quick-8',
  'spinal-express-8',
  'decompress-8',
  'sleep-evening-10',
  'focus-center-8',
] as const

const COLLECTION_BODY_AREA: Partial<Record<string, YogaBodyArea>> = {
  'spinal-mobility': 'back_spine',
  'hip-lower-back': 'hips_lower_back',
  'strength-posture': 'full_body',
  'energy-boost': 'full_body',
  'lunch-reset': 'full_body',
}

const NAME_BODY_KEYWORDS: { pattern: RegExp; area: YogaBodyArea }[] = [
  { pattern: /neck|shoulder|upper back|chest/i, area: 'neck_shoulders' },
  { pattern: /wrist|forearm|plank|arm/i, area: 'wrists_arms' },
  { pattern: /spine|spinal|twist|backbend/i, area: 'back_spine' },
  { pattern: /hip|lower back|pigeon/i, area: 'hips_lower_back' },
  { pattern: /full body|sun salutation|hatha|complete/i, area: 'full_body' },
]

function unique<T>(arr: T[]): T[] {
  return [...new Set(arr)]
}

export function inferBodyAreas(course: YogaCourse): YogaBodyArea[] {
  const areas: YogaBodyArea[] = []
  const fromCollection = COLLECTION_BODY_AREA[course.collection_id]
  if (fromCollection) areas.push(fromCollection)

  for (const { pattern, area } of NAME_BODY_KEYWORDS) {
    if (pattern.test(course.name) || pattern.test(course.benefit_headline)) {
      areas.push(area)
    }
  }

  if (
    course.focus === 'Full Body' ||
    course.focus === 'Energy & Flexibility' ||
    /full|class|flow/i.test(course.name)
  ) {
    areas.push('full_body')
  }

  return unique(areas.length ? areas : ['full_body'])
}

export function inferHubTags(course: YogaCourse): YogaHubTag[] {
  const tags: YogaHubTag[] = []

  if (
    course.id === 'morning-flow' ||
    /morning|wake|sun/i.test(course.name + course.benefit_headline)
  ) {
    tags.push('morning')
  }

  if (course.session_kind === 'express') tags.push('express')
  if (/evening|sleep|wind-down|restorative/i.test(course.name)) tags.push('post_stress')

  return unique(tags)
}

export function enrichCourseHubMetadata(course: YogaCourse): YogaCourse {
  return {
    ...course,
    body_areas: inferBodyAreas(course),
    hub_tags: inferHubTags(course),
  }
}

function courseMap(courses: YogaCourse[]): Map<string, YogaCourse> {
  return new Map(courses.map((c) => [c.id, c]))
}

export function getCourseById(id: string, courses: YogaCourse[]): YogaCourse | undefined {
  return courseMap(courses).get(id)
}

const HUB_SECTION_MAX = 6

function resolveCuratedIds(ids: readonly string[], courses: YogaCourse[]): YogaCourse[] {
  const map = courseMap(courses)
  return ids
    .map((id) => map.get(id))
    .filter((c): c is YogaCourse => c != null)
    .slice(0, HUB_SECTION_MAX)
}

export function getCoursesForHubSection(
  sectionId: YogaHubSectionId,
  courses: YogaCourse[]
): YogaCourse[] {
  switch (sectionId) {
    case 'start_here':
      return resolveCuratedIds(START_HERE_COURSE_IDS, courses)
    case 'morning':
      return resolveCuratedIds(MORNING_COURSE_IDS, courses)
    case 'standing_flow':
      return resolveCuratedIds(STANDING_FLOW_COURSE_IDS, courses)
    case 'floor_work':
      return resolveCuratedIds(FLOOR_WORK_COURSE_IDS, courses)
    case 'express':
      return resolveCuratedIds(EXPRESS_COURSE_IDS, courses)
    case 'neck_shoulders':
    case 'back_spine':
    case 'hips_lower_back':
    case 'wrists_arms':
    case 'full_body':
      return resolveCuratedIds(BODY_AREA_COURSE_IDS[sectionId], courses)
    default:
      return []
  }
}

export function getMorningRoutineCourses(courses: YogaCourse[]): YogaCourse[] {
  return MORNING_ROUTINE.steps
    .map((s) => getCourseById(s.courseId, courses))
    .filter((c): c is YogaCourse => c != null)
}

export function getExploreCourses(courses: YogaCourse[]): YogaCourse[] {
  return [...courses].sort((a, b) => a.name.localeCompare(b.name))
}

export function courseUseWhen(course: YogaCourse): string {
  if (course.workplace_tag) return course.workplace_tag
  return COLLECTION_BY_ID[course.collection_id]?.title ?? course.focus
}

export const ALL_CURATED_SECTIONS: YogaHubSectionId[] = [
  'start_here',
  'morning',
  'standing_flow',
  'floor_work',
  'express',
  'neck_shoulders',
  'back_spine',
  'hips_lower_back',
  'wrists_arms',
  'full_body',
]

export const CURATED_IDS_BY_SECTION: Record<YogaHubSectionId, readonly string[]> = {
  start_here: START_HERE_COURSE_IDS,
  morning: MORNING_COURSE_IDS,
  standing_flow: STANDING_FLOW_COURSE_IDS,
  floor_work: FLOOR_WORK_COURSE_IDS,
  express: EXPRESS_COURSE_IDS,
  neck_shoulders: BODY_AREA_COURSE_IDS.neck_shoulders,
  back_spine: BODY_AREA_COURSE_IDS.back_spine,
  hips_lower_back: BODY_AREA_COURSE_IDS.hips_lower_back,
  wrists_arms: BODY_AREA_COURSE_IDS.wrists_arms,
  full_body: BODY_AREA_COURSE_IDS.full_body,
}
