import { STUDIO_SESSION_IDS } from '../data/yoga/studio-library'
import { YOGA_COURSES, YOGA_COURSES_ALL } from '../data/yoga-courses'
import { CANONICAL_COURSE_IDS } from '../data/yoga/canonical-catalog'
import { POSE_MAP } from '../data/yoga/normalized-loader'
import { estimateSessionSeconds } from '../data/yoga/duration-policy'

const TOLERANCE = 0.12
const STUDIO_COUNT = STUDIO_SESSION_IDS.length

describe('yoga catalog validation', () => {
  it('has 16 studio sessions with valid slugs and duration budgets', () => {
    const errors: string[] = []
    const ids = new Set<string>()

    expect(YOGA_COURSES_ALL.length).toBe(STUDIO_COUNT)
    expect(YOGA_COURSES.length).toBe(CANONICAL_COURSE_IDS.length)
    expect(YOGA_COURSES.length).toBe(STUDIO_COUNT)

    for (const course of YOGA_COURSES_ALL) {
      if (ids.has(course.id)) {
        errors.push(`Duplicate course id: ${course.id}`)
      }
      ids.add(course.id)

      if (!course.collection_id) {
        errors.push(`${course.id}: missing collection_id`)
      }
      if (!course.benefit_headline) {
        errors.push(`${course.id}: missing benefit_headline`)
      }

      for (const s of course.scheduled) {
        if (!POSE_MAP[s.pose_slug]) {
          errors.push(`${course.id}: unknown pose slug "${s.pose_slug}"`)
        }
      }

      const estimated = estimateSessionSeconds(course.scheduled, course.rest_between_poses)
      const target = course.duration_minutes * 60
      const drift = Math.abs(estimated - target) / target
      if (drift > TOLERANCE) {
        errors.push(
          `${course.id}: duration drift ${(drift * 100).toFixed(
            1
          )}% (est ${estimated}s vs ${target}s)`
        )
      }
    }

    if (errors.length) {
      throw new Error(errors.join('\n'))
    }
  })
})
