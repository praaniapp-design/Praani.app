import { STUDIO_SESSION_IDS } from '../data/yoga/studio-library'
import {
  YOGA_SILENT_CATEGORIES,
  yogaSilentCourseIds,
  yogaSilentUsesStudioOnly,
} from '../data/yoga/silentCategories'
import { HOME_MODALITIES } from '../components/home/concepts/homeConceptData'
import fs from 'fs'
import path from 'path'

describe('silent yoga categories', () => {
  it('browses eight categories and never the whole pose catalogue', () => {
    expect(YOGA_SILENT_CATEGORIES.map((c) => c.id)).toEqual([
      'morning-wake',
      'desk-chair',
      'neck-shoulders',
      'hips-back',
      'energy-stand',
      'evening-unwind',
      'night-restore',
      'beginner-path',
    ])
    YOGA_SILENT_CATEGORIES.forEach((c) => {
      expect(c.courseIds.length).toBeGreaterThan(0)
      expect(c.courseIds.length).toBeLessThanOrEqual(4)
    })
    expect(yogaSilentCourseIds().length).toBeLessThan(STUDIO_SESSION_IDS.length)
    expect(yogaSilentUsesStudioOnly()).toBe(true)
  })

  it('keeps Stretch and Yoga on different home doors', () => {
    expect(HOME_MODALITIES.find((m) => m.id === 'yoga_sessions')?.route).toBe('YogaHome')
    expect(HOME_MODALITIES.find((m) => m.id === 'yoga')?.route).toBe('YogaBrowse')
    const screen = fs.readFileSync(path.join(__dirname, '../screens/YogaBrowseScreen.tsx'), 'utf8')
    expect(screen).toMatch(/GuidedSession/)
    expect(screen).not.toMatch(/YogaVoiceSession|PoseLibrary/)
  })
})
