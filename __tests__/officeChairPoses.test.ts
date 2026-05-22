import {
  OFFICE_CHAIR_POSES,
  OFFICE_CHAIR_POSE_SLUGS,
  isOfficeChairPose,
} from '../data/yoga/office-chair-poses'
import { YOGA_COURSES_ALL } from '../data/yoga-courses'
import { POSES_BY_CATEGORY } from '../data/yoga/normalized-loader'

describe('office chair poses', () => {
  it('shortlist only contains seated-category poses', () => {
    for (const pose of OFFICE_CHAIR_POSES) {
      expect(pose.category).toBe('seated')
    }
  })

  it('has a meaningful shortlist smaller than full seated catalog', () => {
    const seatedTotal = (POSES_BY_CATEGORY.seated ?? []).length
    expect(OFFICE_CHAIR_POSES.length).toBeGreaterThan(10)
    expect(OFFICE_CHAIR_POSES.length).toBeLessThan(seatedTotal)
    expect(OFFICE_CHAIR_POSE_SLUGS.length).toBe(OFFICE_CHAIR_POSES.length)
  })

  it('isOfficeChairPose matches shortlist', () => {
    expect(isOfficeChairPose('easy')).toBe(true)
    expect(isOfficeChairPose('mountain')).toBe(false)
  })

  it('chair-at-desk sessions exist in full catalog', () => {
    const chair = YOGA_COURSES_ALL.filter((c) => c.collection_id === 'chair-at-desk')
    expect(chair.length).toBeGreaterThanOrEqual(10)
    for (const course of chair) {
      for (const s of course.scheduled) {
        expect(isOfficeChairPose(s.pose_slug) || s.pose_slug === 'easy').toBe(true)
      }
    }
  })
})
