import { YOGA_COURSES, YOGA_COURSES_ALL } from '../data/yoga-courses'
import { CANONICAL_COURSE_IDS, isCanonicalCourseId } from '../data/yoga/canonical-catalog'
import {
  ALL_CURATED_SECTIONS,
  CURATED_IDS_BY_SECTION,
  MORNING_ROUTINE,
  getCourseById,
  getCoursesForHubSection,
} from '../data/yoga/yoga-hub-taxonomy'

describe('yogaHubTaxonomy', () => {
  it('enriches every course with body_areas and hub_tags', () => {
    for (const course of YOGA_COURSES_ALL) {
      expect(course.body_areas?.length).toBeGreaterThan(0)
      expect(Array.isArray(course.hub_tags)).toBe(true)
    }
  })

  it('exposes the 17-session studio catalog', () => {
    expect(CANONICAL_COURSE_IDS.length).toBe(17)
    expect(YOGA_COURSES.length).toBe(CANONICAL_COURSE_IDS.length)
    for (const course of YOGA_COURSES) {
      expect(isCanonicalCourseId(course.id)).toBe(true)
    }
  })

  it('resolves all curated IDs in the public catalog', () => {
    const ids = new Set(YOGA_COURSES.map((c) => c.id))
    const missing: string[] = []

    for (const section of ALL_CURATED_SECTIONS) {
      for (const id of CURATED_IDS_BY_SECTION[section]) {
        if (!ids.has(id)) {
          missing.push(`${section}:${id}`)
        }
      }
    }

    for (const step of MORNING_ROUTINE.steps) {
      if (!ids.has(step.courseId)) {
        missing.push(`morning:${step.courseId}`)
      }
    }

    expect(missing).toEqual([])
  })

  it('returns at most 6 courses per hub section', () => {
    for (const section of ALL_CURATED_SECTIONS) {
      const courses = getCoursesForHubSection(section, YOGA_COURSES)
      expect(courses.length).toBeGreaterThan(0)
      expect(courses.length).toBeLessThanOrEqual(6)
    }
  })

  it('tags morning-flow as morning', () => {
    const morning = getCourseById('morning-flow', YOGA_COURSES)
    expect(morning?.hub_tags).toContain('morning')
  })

  it('infers full body for morning class', () => {
    const raw = YOGA_COURSES.find((c) => c.id === 'morning-flow')
    expect(raw?.body_areas).toContain('full_body')
  })
})
