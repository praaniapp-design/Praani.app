import { normalizeCourseDuration } from '../../engine/catalogBuilder'
import { studioVoiceCourse } from './voice/studioYogaVoice'
import type { ScheduledPose, YogaCourse } from '../yoga-types'

function sched(items: { slug: string; seconds: number; note?: string }[]): ScheduledPose[] {
  return items.map(({ slug, seconds, note }) => ({
    pose_slug: slug,
    duration_seconds: seconds,
    transition_note: note,
  }))
}

type StudioCategoryId = 'morning' | 'standing' | 'hips' | 'calm' | 'evening' | 'strength'

export type StudioCategory = {
  id: StudioCategoryId | 'all'
  label: string
  courseIds: readonly string[]
}

export type StudioSessionMeta = {
  category: StudioCategoryId
  format: string
  bestFor?: string
}

type StudioInput = Omit<YogaCourse, 'scheduled' | 'subtitle'> & {
  scheduled: ScheduledPose[]
  studio: StudioSessionMeta
}

function studio(c: StudioInput): YogaCourse & { studio: StudioSessionMeta } {
  const { studio: meta, ...course } = c
  // Voiced classes (the 16 on /yoga/classes): pose seconds come from the voice plan, so the timer and the cues
  // share one schedule. No normalizer stretch; the minute label is the plan's true length.
  const voice = studioVoiceCourse(course.id)
  if (voice && voice.poses.length === course.scheduled.length) {
    const scheduled = course.scheduled.map((s, i) =>
      voice.poses[i].slug === s.pose_slug ? { ...s, duration_seconds: voice.poses[i].seconds } : s
    )
    return {
      ...course,
      duration_minutes: voice.minutes,
      rest_between_poses: voice.rest,
      scheduled,
      subtitle: `${course.level} · ${voice.minutes} min · ${meta.format}`,
      studio: meta,
    }
  }
  const normalized = normalizeCourseDuration({
    ...course,
    subtitle: `${course.level} · ${course.duration_minutes} min · ${meta.format}`,
  })
  return { ...normalized, studio: meta }
}

const RAW_STUDIO: (YogaCourse & { studio: StudioSessionMeta })[] = [
  studio({
    id: 'morning-flow',
    name: 'Morning wake-up',
    benefit_headline: 'Gentle standing flow — breathe, stretch, and settle in',
    level: 'Beginner',
    duration_minutes: 10,
    focus: 'Energy & Flexibility',
    thumbnail_pose_slug: 'mountain',
    color_accent: '#2563EB',
    rest_between_poses: 5,
    collection_id: 'energy-boost',
    session_kind: 'standard',
    studio: { category: 'morning', format: 'Standing + savasana', bestFor: 'Great first class' },
    scheduled: sched([
      { slug: 'mountain', seconds: 45, note: 'Center — stand tall, steady breath.' },
      { slug: 'cat', seconds: 40, note: 'Warm-up — exhale, round the spine.' },
      { slug: 'dog', seconds: 40, note: 'Warm-up — inhale, lengthen.' },
      { slug: 'forward-bend', seconds: 45 },
      { slug: 'downward-dog', seconds: 45 },
      { slug: 'warrior-i', seconds: 69, note: 'Standing — bend the front knee.' },
      { slug: 'warrior-ii', seconds: 69 },
      { slug: 'triangle', seconds: 45 },
      { slug: 'child', seconds: 54, note: 'Brief rest before closing.' },
      { slug: 'corpse', seconds: 122, note: 'Savasana — let the body settle.' },
    ]),
  }),
  studio({
    id: 'energy-quick-8',
    name: 'Quick energy',
    benefit_headline: 'Short standing stretches when you need a lift',
    level: 'Beginner',
    duration_minutes: 7,
    focus: 'Energy & Flexibility',
    thumbnail_pose_slug: 'mountain',
    color_accent: '#DC2626',
    rest_between_poses: 4,
    collection_id: 'energy-boost',
    session_kind: 'express',
    studio: { category: 'morning', format: 'Standing', bestFor: 'Beginner' },
    scheduled: sched([
      { slug: 'mountain', seconds: 45, note: 'Stand tall — three steady breaths.' },
      { slug: 'forward-bend', seconds: 45 },
      { slug: 'downward-dog', seconds: 45 },
      { slug: 'warrior-ii', seconds: 76 },
      { slug: 'child', seconds: 67 },
      { slug: 'corpse', seconds: 101, note: 'Short rest to finish.' },
    ]),
  }),
  studio({
    id: 'energy-sun-12',
    name: 'Gentle sun flow',
    benefit_headline: 'A partial sun salutation — fold, plank, and downdog linked with breath',
    level: 'Beginner',
    duration_minutes: 10,
    focus: 'Energy & Flexibility',
    thumbnail_pose_slug: 'downward-dog',
    color_accent: '#DC2626',
    rest_between_poses: 5,
    collection_id: 'energy-boost',
    session_kind: 'standard',
    studio: { category: 'morning', format: 'Standing flow + rest' },
    scheduled: sched([
      { slug: 'mountain', seconds: 45, note: 'Inhale — reach up.' },
      { slug: 'forward-bend', seconds: 45, note: 'Exhale — fold forward.' },
      { slug: 'plank', seconds: 32, note: 'Step back — strong core.' },
      { slug: 'cobra', seconds: 36, note: 'Low Cobra — hips stay down, lift the chest gently.' },
      { slug: 'downward-dog', seconds: 45, note: 'Exhale — lengthen the spine.' },
      { slug: 'warrior-i', seconds: 85, note: 'Step forward — stable legs.' },
      { slug: 'child', seconds: 85, note: 'Rest on the mat.' },
      { slug: 'corpse', seconds: 174, note: 'Integrate the flow.' },
    ]),
  }),
  studio({
    id: 'lunch-standing-10',
    name: 'Standing flow',
    benefit_headline: 'Classic standing poses linked with your breath',
    level: 'Beginner',
    duration_minutes: 8,
    focus: 'Energy & Flexibility',
    thumbnail_pose_slug: 'mountain',
    color_accent: '#059669',
    rest_between_poses: 5,
    collection_id: 'lunch-reset',
    session_kind: 'standard',
    studio: { category: 'standing', format: 'Standing' },
    scheduled: sched([
      { slug: 'mountain', seconds: 45 },
      { slug: 'forward-bend', seconds: 45 },
      { slug: 'downward-dog', seconds: 45 },
      { slug: 'warrior-ii', seconds: 90 },
      { slug: 'child', seconds: 87 },
      { slug: 'corpse', seconds: 135 },
    ]),
  }),
  studio({
    id: 'focus-balance-10',
    name: 'Balance & focus',
    benefit_headline: 'Tree pose and standing shapes to steady your mind',
    level: 'Beginner',
    duration_minutes: 8,
    focus: 'Strength',
    thumbnail_pose_slug: 'tree',
    color_accent: '#7C3AED',
    rest_between_poses: 5,
    collection_id: 'executive-focus',
    session_kind: 'standard',
    studio: { category: 'standing', format: 'Standing + balance' },
    scheduled: sched([
      { slug: 'mountain', seconds: 45, note: 'Ground through both feet.' },
      { slug: 'tree', seconds: 86, note: 'Find a steady focal point.' },
      { slug: 'warrior-ii', seconds: 86 },
      { slug: 'triangle', seconds: 45 },
      { slug: 'child', seconds: 86 },
      { slug: 'corpse', seconds: 133 },
    ]),
  }),
  studio({
    id: 'lunch-flow-15',
    name: 'Balanced flow',
    benefit_headline: 'Standing warriors and triangle, then floor rest',
    level: 'Intermediate',
    duration_minutes: 10,
    focus: 'Full Body',
    thumbnail_pose_slug: 'warrior-ii',
    color_accent: '#059669',
    rest_between_poses: 6,
    collection_id: 'lunch-reset',
    session_kind: 'standard',
    studio: { category: 'standing', format: 'Standing + floor' },
    scheduled: sched([
      { slug: 'mountain', seconds: 45 },
      { slug: 'forward-bend', seconds: 45 },
      { slug: 'downward-dog', seconds: 45 },
      { slug: 'warrior-ii', seconds: 90 },
      { slug: 'triangle', seconds: 45 },
      { slug: 'child', seconds: 90 },
      { slug: 'corpse', seconds: 180 },
    ]),
  }),
  studio({
    id: 'hip-lunch-12',
    name: 'Open the hips',
    benefit_headline: 'Floor work for tight hips after sitting',
    level: 'Beginner',
    duration_minutes: 9,
    focus: 'Flexibility',
    thumbnail_pose_slug: 'supine-pigeon',
    color_accent: '#7C3AED',
    rest_between_poses: 6,
    collection_id: 'hip-lower-back',
    session_kind: 'standard',
    studio: { category: 'hips', format: 'Floor + hips' },
    scheduled: sched([
      { slug: 'child', seconds: 90, note: 'Settle onto the mat.' },
      { slug: 'supine-pigeon', seconds: 100, note: 'Gentle hip stretch — both sides if time.' },
      { slug: 'supine-spinal-twist', seconds: 100 },
      { slug: 'blissful-baby', seconds: 60 },
      { slug: 'corpse', seconds: 180 },
    ]),
  }),
  studio({
    id: 'hip-opener',
    name: 'Deep hip release',
    benefit_headline: 'Standing warm-up, then bound-angle and pigeon on the floor',
    level: 'Beginner',
    duration_minutes: 12,
    focus: 'Flexibility',
    thumbnail_pose_slug: 'pigeon-half',
    color_accent: '#7C3AED',
    rest_between_poses: 6,
    collection_id: 'hip-lower-back',
    session_kind: 'standard',
    studio: { category: 'hips', format: 'Standing + floor hips' },
    scheduled: sched([
      { slug: 'mountain', seconds: 45 },
      { slug: 'forward-bend', seconds: 45 },
      { slug: 'lunge-crescent', seconds: 90 },
      { slug: 'downward-dog', seconds: 45 },
      { slug: 'bound-angle', seconds: 90 },
      { slug: 'pigeon-half', seconds: 100 },
      { slug: 'child', seconds: 90 },
      { slug: 'corpse', seconds: 180 },
    ]),
  }),
  studio({
    id: 'spine-twist-12',
    name: 'Gentle twists',
    benefit_headline: 'Release your back with slow seated and supine twists',
    level: 'Beginner',
    duration_minutes: 10,
    focus: 'Flexibility',
    thumbnail_pose_slug: 'marichi-iii',
    color_accent: '#2563EB',
    rest_between_poses: 6,
    collection_id: 'spinal-mobility',
    session_kind: 'standard',
    studio: { category: 'hips', format: 'Seated + twists' },
    scheduled: sched([
      { slug: 'easy', seconds: 90, note: 'Sit comfortably — lengthen the spine.' },
      { slug: 'marichi-iii', seconds: 110, note: 'Twist gently — both sides.' },
      { slug: 'supine-spinal-twist', seconds: 100 },
      { slug: 'child', seconds: 90 },
      { slug: 'corpse', seconds: 180 },
    ]),
  }),
  studio({
    id: 'full-body-stretch',
    name: 'Full body stretch',
    benefit_headline: 'Warm-up through standing poses, hip stretch, and savasana',
    level: 'Beginner',
    duration_minutes: 11,
    focus: 'Full Body',
    thumbnail_pose_slug: 'downward-dog',
    color_accent: '#2563EB',
    rest_between_poses: 6,
    collection_id: 'lunch-reset',
    session_kind: 'standard',
    studio: { category: 'hips', format: 'Standing warm-up + hips' },
    scheduled: sched([
      { slug: 'mountain', seconds: 45, note: 'Stand tall — steady breath.' },
      { slug: 'cat', seconds: 40, note: 'Warm the spine.' },
      { slug: 'dog', seconds: 40, note: 'Lengthen the back.' },
      { slug: 'forward-bend', seconds: 45 },
      { slug: 'warrior-ii', seconds: 90 },
      { slug: 'pigeon-half', seconds: 100, note: 'Hip stretch on the floor.' },
      { slug: 'child', seconds: 90 },
      { slug: 'corpse', seconds: 180 },
    ]),
  }),
  studio({
    id: 'easy-stretch-10',
    name: 'Easy stretch',
    benefit_headline: 'Slow floor stretches for your back and hips — no standing needed',
    level: 'Beginner',
    duration_minutes: 9,
    focus: 'Flexibility',
    thumbnail_pose_slug: 'child',
    color_accent: '#0F766E',
    rest_between_poses: 5,
    collection_id: 'hip-lower-back',
    session_kind: 'standard',
    studio: { category: 'calm', format: 'Floor stretch', bestFor: 'Great first class' },
    scheduled: sched([
      { slug: 'child', seconds: 83, note: 'Settle onto the mat — soft breath.' },
      { slug: 'cat', seconds: 40, note: 'Exhale — round the spine.' },
      { slug: 'dog', seconds: 40, note: 'Inhale — open the chest.' },
      { slug: 'bound-angle', seconds: 90, note: 'Let the knees drop gently.' },
      { slug: 'supine-spinal-twist', seconds: 83, note: 'Twist both sides if you can.' },
      { slug: 'blissful-baby', seconds: 60 },
      { slug: 'corpse', seconds: 125, note: 'Rest — nothing to do.' },
    ]),
  }),
  studio({
    id: 'calm-breath-10',
    name: 'Breath & center',
    benefit_headline: 'Simple seated breathing before you move',
    level: 'Beginner',
    duration_minutes: 9,
    focus: 'Stress Relief',
    thumbnail_pose_slug: 'bound-angle',
    color_accent: '#0F766E',
    rest_between_poses: 5,
    collection_id: 'pre-meeting-calm',
    session_kind: 'standard',
    studio: { category: 'calm', format: 'Seated + breath' },
    scheduled: sched([
      { slug: 'easy', seconds: 90, note: 'Close the eyes — slow nasal breath.' },
      { slug: 'bound-angle', seconds: 90 },
      { slug: 'butterfly', seconds: 90 },
      { slug: 'child', seconds: 90 },
      { slug: 'corpse', seconds: 140 },
    ]),
  }),
  studio({
    id: 'stress-relief-15',
    name: 'Stress release',
    benefit_headline: 'Floor poses for hips and back — let tension drain away',
    level: 'Beginner',
    duration_minutes: 13,
    focus: 'Stress Relief',
    thumbnail_pose_slug: 'child',
    color_accent: '#0F766E',
    rest_between_poses: 6,
    collection_id: 'post-meeting-decompress',
    session_kind: 'standard',
    studio: { category: 'calm', format: 'Floor + restorative' },
    scheduled: sched([
      { slug: 'easy', seconds: 90 },
      { slug: 'child', seconds: 90 },
      { slug: 'supine-pigeon', seconds: 100 },
      { slug: 'bound-angle', seconds: 90 },
      { slug: 'seated-forward-bend', seconds: 90 },
      { slug: 'supine-spinal-twist', seconds: 100 },
      { slug: 'corpse', seconds: 170 },
    ]),
  }),
  studio({
    id: 'evening-unwind',
    name: 'Evening unwind',
    benefit_headline: 'Floor stretches and rest to release the day',
    level: 'Beginner',
    duration_minutes: 9,
    focus: 'Stress Relief',
    thumbnail_pose_slug: 'child',
    color_accent: '#6366F1',
    rest_between_poses: 6,
    collection_id: 'sleep-wind-down',
    session_kind: 'standard',
    studio: { category: 'evening', format: 'Seated + floor', bestFor: 'Beginner' },
    scheduled: sched([
      { slug: 'easy', seconds: 83 },
      { slug: 'bound-angle', seconds: 90 },
      { slug: 'seated-forward-bend', seconds: 90 },
      { slug: 'child', seconds: 90 },
      { slug: 'corpse', seconds: 148 },
    ]),
  }),
  studio({
    id: 'decompress-8',
    name: 'Quick floor rest',
    benefit_headline: 'Child’s pose, gentle twists, and savasana on the mat',
    level: 'Beginner',
    duration_minutes: 7,
    focus: 'Stress Relief',
    thumbnail_pose_slug: 'child',
    color_accent: '#6366F1',
    rest_between_poses: 4,
    collection_id: 'post-meeting-decompress',
    session_kind: 'express',
    studio: { category: 'evening', format: 'Floor rest' },
    scheduled: sched([
      { slug: 'child', seconds: 90, note: 'Forehead down — slow breath.' },
      { slug: 'supine-spinal-twist', seconds: 100 },
      { slug: 'blissful-baby', seconds: 60 },
      { slug: 'corpse', seconds: 144 },
    ]),
  }),
  studio({
    id: 'sleep-evening-10',
    name: 'Sleep preparation',
    benefit_headline: 'Seated forward folds and twists to settle before bed',
    level: 'Beginner',
    duration_minutes: 9,
    focus: 'Stress Relief',
    thumbnail_pose_slug: 'child',
    color_accent: '#6366F1',
    rest_between_poses: 6,
    collection_id: 'sleep-wind-down',
    session_kind: 'standard',
    studio: { category: 'evening', format: 'Seated + floor' },
    scheduled: sched([
      { slug: 'bound-angle', seconds: 90 },
      { slug: 'seated-forward-bend', seconds: 90 },
      { slug: 'child', seconds: 90 },
      { slug: 'supine-spinal-twist', seconds: 86 },
      { slug: 'corpse', seconds: 153 },
    ]),
  }),
  studio({
    id: 'strength-core-15',
    name: 'Core & strength',
    benefit_headline: 'Plank, chair pose, and downdog for postural strength',
    level: 'Intermediate',
    duration_minutes: 15,
    focus: 'Strength',
    thumbnail_pose_slug: 'plank',
    color_accent: '#B45309',
    rest_between_poses: 6,
    collection_id: 'strength-posture',
    session_kind: 'standard',
    studio: { category: 'strength', format: 'Standing + core' },
    scheduled: sched([
      { slug: 'mountain', seconds: 35 },
      { slug: 'plank', seconds: 45, note: 'Strong line from head to heels.' },
      { slug: 'four-limbed-staff', seconds: 35 },
      { slug: 'downward-dog', seconds: 45 },
      { slug: 'chair', seconds: 45 },
      { slug: 'child', seconds: 45 },
      { slug: 'corpse', seconds: 80 },
    ]),
  }),
]

/** Strip internal studio metadata before exposing as YogaCourse. */
export const STUDIO_SESSIONS: YogaCourse[] = RAW_STUDIO.map(({ studio: _s, ...course }) => course)

export const STUDIO_SESSION_IDS = STUDIO_SESSIONS.map((c) => c.id) as readonly string[]

const META_BY_ID = Object.fromEntries(RAW_STUDIO.map((c) => [c.id, c.studio])) as Record<
  string,
  StudioSessionMeta
>

export function getStudioSessionMeta(courseId: string): StudioSessionMeta | undefined {
  return META_BY_ID[courseId]
}

export function getStudioSession(id: string): YogaCourse | undefined {
  return STUDIO_SESSIONS.find((c) => c.id === id)
}

export function getStudioCategoryLabel(courseId: string): string {
  const meta = META_BY_ID[courseId]
  if (!meta) {
    return 'Yoga class'
  }
  const labels: Record<StudioCategoryId, string> = {
    morning: 'Morning',
    standing: 'Standing',
    hips: 'Hips & spine',
    calm: 'Calm',
    evening: 'Evening',
    strength: 'Strength',
  }
  return labels[meta.category]
}

/** Browse filters for Explore screen */
export const STUDIO_CATEGORIES: StudioCategory[] = [
  { id: 'all', label: 'All', courseIds: STUDIO_SESSION_IDS },
  {
    id: 'morning',
    label: 'Morning',
    courseIds: ['morning-flow', 'energy-quick-8', 'energy-sun-12'],
  },
  {
    id: 'standing',
    label: 'Standing',
    courseIds: ['lunch-standing-10', 'focus-balance-10', 'lunch-flow-15'],
  },
  {
    id: 'hips',
    label: 'Hips & spine',
    courseIds: ['hip-lunch-12', 'hip-opener', 'spine-twist-12', 'full-body-stretch'],
  },
  {
    id: 'calm',
    label: 'Calm',
    courseIds: ['easy-stretch-10', 'calm-breath-10', 'stress-relief-15'],
  },
  {
    id: 'evening',
    label: 'Evening',
    courseIds: ['evening-unwind', 'decompress-8', 'sleep-evening-10'],
  },
  {
    id: 'strength',
    label: 'Strength',
    courseIds: ['strength-core-15'],
  },
]

/**
 * Curated beginner pool for the hub. Hero is filtered out, then the first
 * three remaining are shown so the section always lists three classes.
 */
export const YOGA_BEGINNER_PICKS = [
  'morning-flow',
  'energy-quick-8',
  'easy-stretch-10',
  'evening-unwind',
] as const

/** Single multi-day path promoted on the hub */
export const YOGA_HUB_PROGRAM_ID = 'starter-5' as const

export const YOGA_HUB_PROGRAM_COPY = {
  eyebrow: 'A FIVE-DAY PATH',
  line: 'Day 1 to day 5. About 10 minutes each.',
} as const

/** @deprecated Use course.name directly — kept for gradual migration */
export function getYogaHubDisplay(
  courseId: string,
  fallback?: { name?: string; benefit_headline?: string; subtitle?: string }
): { title: string; teacherLine: string; bestFor?: string } {
  const course = getStudioSession(courseId)
  const meta = getStudioSessionMeta(courseId)
  if (course) {
    return {
      title: course.name,
      teacherLine: course.benefit_headline,
      bestFor: meta?.bestFor,
    }
  }
  return {
    title: fallback?.name ?? 'Yoga class',
    teacherLine: fallback?.benefit_headline ?? fallback?.subtitle ?? '',
  }
}

export function heroCourseIdForHour(hour: number): string {
  if (hour >= 5 && hour < 11) {
    return 'morning-flow'
  }
  if (hour >= 11 && hour < 17) {
    return 'energy-quick-8'
  }
  return 'evening-unwind'
}

export function heroEyebrowForHour(hour: number): string {
  if (hour >= 5 && hour < 11) {
    return 'THIS MORNING'
  }
  if (hour >= 11 && hour < 17) {
    return 'RIGHT NOW'
  }
  return 'THIS EVENING'
}
