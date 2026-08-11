import { enrichCourseHubMetadata } from './yoga/yoga-hub-taxonomy'
import { STUDIO_SESSIONS } from './yoga/studio-library'
import type { ScheduledPose, YogaCourse } from './yoga-types'

/** User-facing studio catalog — 16 curated home sessions. */
export const YOGA_COURSES: YogaCourse[] = STUDIO_SESSIONS.map(enrichCourseHubMetadata)

/** Internal catalog matches public studio library. */
export const YOGA_COURSES_ALL: YogaCourse[] = YOGA_COURSES

/** Return schedule as authored — studio sessions do not use graph expansion. */
export function resolveCourseSchedule(course: YogaCourse): ScheduledPose[] {
  return course.scheduled
}
