import { getBreathePaywallFreeIds, getVisibleTechniques } from '../data/breathingTechniques'
import { YOGA_COURSES } from '../data/yoga-courses'

describe('free tier boundaries', () => {
  it('exposes paywall free breathe ids that all exist in visible techniques', () => {
    const freeIds = getBreathePaywallFreeIds()
    const visibleIds = new Set(getVisibleTechniques().map((t) => t.id))

    expect(freeIds.length).toBeGreaterThan(0)
    for (const id of freeIds) {
      expect(visibleIds.has(id)).toBe(true)
    }
  })

  it('uses YOGA_COURSES[0] as the default free yoga course', () => {
    expect(YOGA_COURSES[0]).toBeDefined()
    expect(YOGA_COURSES[0]!.id).toBeTruthy()
  })
})
