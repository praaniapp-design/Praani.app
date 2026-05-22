import { bridgePoseSequence } from './yoga/pose-graph'
import { buildCoursesFromRecipes, mergeCourseCatalog } from '../engine/catalogBuilder'
import { FLAGSHIP_COURSES } from './yoga/flagship-courses'
import { OFFICE_CHAIR_FLAGSHIP } from './yoga/office-chair-courses'
import { OFFICE_CHAIR_RECIPES } from './yoga/office-chair-recipes'
import { SESSION_RECIPES } from './yoga/session-recipes'
import { filterPublicCourses } from './yoga/canonical-catalog'
import { enrichCourseHubMetadata } from './yoga/yoga-hub-taxonomy'
import type { ScheduledPose, YogaCourse } from './yoga-types'

const GENERATED_COURSES = [
  ...buildCoursesFromRecipes(SESSION_RECIPES),
  ...buildCoursesFromRecipes(OFFICE_CHAIR_RECIPES),
]

const RAW_COURSES = mergeCourseCatalog(
  [...FLAGSHIP_COURSES, ...OFFICE_CHAIR_FLAGSHIP],
  GENERATED_COURSES
)

export const YOGA_COURSES_ALL: YogaCourse[] = RAW_COURSES.map(enrichCourseHubMetadata)

/** User-facing catalog (~30 focused sessions). */
export const YOGA_COURSES: YogaCourse[] = filterPublicCourses(YOGA_COURSES_ALL)

/** Expand course anchors with graph transitions when flagged. */
export function resolveCourseSchedule(course: YogaCourse): ScheduledPose[] {
  if (!course.use_graph_transitions) return course.scheduled

  const anchors = course.scheduled.map((s) => s.pose_slug)
  const bridged = bridgePoseSequence(anchors, { maxDepth: 4, preferMainPoses: true })
  const durationBySlug = Object.fromEntries(
    course.scheduled.map((s) => [s.pose_slug, s.duration_seconds])
  )

  return bridged.map((slug) => ({
    pose_slug: slug,
    duration_seconds: durationBySlug[slug] ?? 20,
    transition_note: durationBySlug[slug] ? undefined : 'Flow transition',
  }))
}
