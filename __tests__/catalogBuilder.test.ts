import { buildCourseFromRecipe, buildCoursesFromRecipes } from '../engine/catalogBuilder'
import { SESSION_RECIPES } from '../data/yoga/session-recipes'
import { OFFICE_CHAIR_RECIPES } from '../data/yoga/office-chair-recipes'
import { YOGA_COURSES, YOGA_COURSES_ALL } from '../data/yoga-courses'
import { STUDIO_SESSION_IDS } from '../data/yoga/studio-library'

describe('catalogBuilder', () => {
  it('builds course with required metadata from recipe', () => {
    const recipe = SESSION_RECIPES[0]
    const course = buildCourseFromRecipe(recipe)
    expect(course.id).toBe(recipe.id)
    expect(course.collection_id).toBe(recipe.collection_id)
    expect(course.scheduled.length).toBeGreaterThan(0)
    expect(course.benefit_headline).toBe(recipe.benefit_headline)
  })

  it('studio catalog has 16 public sessions', () => {
    expect(YOGA_COURSES_ALL.length).toBe(16)
    expect(YOGA_COURSES.length).toBe(16)
    expect(STUDIO_SESSION_IDS.length).toBe(16)
  })

  it('all courses have unique ids', () => {
    const ids = YOGA_COURSES_ALL.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
