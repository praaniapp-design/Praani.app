import BreatheTheme from '../constants/BreatheTheme'
import YogaTheme from '../constants/YogaTheme'
import { PraaniTheme } from '../constants/HomeStudioTheme'

describe('theme contract (shipping tokens)', () => {
  it('BreatheTheme exposes rhythm and card tokens', () => {
    expect(BreatheTheme.phase.inhale).toBeTruthy()
    expect(BreatheTheme.phase.hold).toBeTruthy()
    expect(BreatheTheme.phase.exhale).toBeTruthy()
    expect(BreatheTheme.accentPurple).toBeTruthy()
    expect(BreatheTheme.accent).toBe(PraaniTheme.primary)
  })

  it('YogaTheme exposes layout and session chrome tokens', () => {
    expect(YogaTheme.spacing.xs).toBeGreaterThan(0)
    expect(YogaTheme.overlay).toBeTruthy()
    expect(YogaTheme.shadows.card.shadowColor).toBeTruthy()
  })
})
