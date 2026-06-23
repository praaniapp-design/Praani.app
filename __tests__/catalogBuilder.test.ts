import { buildCourseFromRecipe } from '../engine/catalogBuilder'
import { SESSION_RECIPES } from '../data/yoga/session-recipes'
import { YOGA_COURSES, YOGA_COURSES_ALL } from '../data/yoga-courses'

describe('catalogBuilder', () => {
  it('builds course with required metadata from recipe', () => {
    const recipe = SESSION_RECIPES[0]
    const course = buildCourseFromRecipe(recipe)
    expect(course.id).toBe(recipe.id)
    expect(course.collection_id).toBe(recipe.collection_id)
    expect(course.scheduled.length).toBeGreaterThan(0)
    expect(course.benefit_headline).toBe(recipe.benefit_headline)
  })

  it('merged catalog has at least 55 courses internally', () => {
    expect(YOGA_COURSES_ALL.length).toBeGreaterThanOrEqual(55)
    expect(YOGA_COURSES.length).toBeGreaterThanOrEqual(30)
  })

  it('all courses have unique ids', () => {
    const ids = YOGA_COURSES_ALL.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
