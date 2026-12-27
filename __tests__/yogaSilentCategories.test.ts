import { COVER } from '../content/covers'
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

  it('gives Stretch and Yoga different Home pictures', () => {
    const src = fs.readFileSync(
      path.join(__dirname, '../components/home/v3/PracticeCards.tsx'),
      'utf8'
    )
    expect(src).toMatch(/art: 'stretch'/)
    expect(src).not.toMatch(/id: 'yoga_sessions',\s*art: 'yoga'/)
    expect(COVER.stretch).toBeTruthy()
    expect(COVER.yoga).toBeTruthy()
    const covers = fs.readFileSync(path.join(__dirname, '../content/covers.ts'), 'utf8')
    const photo = (k: string) => new RegExp(`  ${k}: require\\('([^']+)'\\)`).exec(covers)?.[1]
    expect(photo('stretch')).not.toBe(photo('yoga'))
  })

  it('hides Stretch on Home while Yoga stays', () => {
    const flag = fs.readFileSync(path.join(__dirname, '../constants/stretchGate.ts'), 'utf8')
    const cards = fs.readFileSync(
      path.join(__dirname, '../components/home/v3/PracticeCards.tsx'),
      'utf8'
    )
    expect(flag).toMatch(/STRETCH_HOME_ENABLED = false/)
    expect(cards).toMatch(/STRETCH_HOME_ENABLED \? card\(stretch/)
    expect(cards).toMatch(/card\(yoga, false\)/)
  })

  it('keeps Stretch and Yoga on different home doors', () => {
    expect(HOME_MODALITIES.find((m) => m.id === 'yoga_sessions')?.route).toBe('YogaHome')
    expect(HOME_MODALITIES.find((m) => m.id === 'yoga')?.route).toBe('YogaBrowse')
    const screen = fs.readFileSync(path.join(__dirname, '../screens/YogaBrowseScreen.tsx'), 'utf8')
    expect(screen).toMatch(/GuidedSession/)
    expect(screen).not.toMatch(/YogaVoiceSession|PoseLibrary/)
  })
})
