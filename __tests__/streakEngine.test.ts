import { computeNewBadges } from '../engine/streakEngine'

describe('streakEngine first_breathe badge', () => {
  it('awards first_breathe on first breathe modality session', () => {
    const badges = computeNewBadges(
      {
        badgesEarned: [],
        completedSessions: [],
        totalMinutesPracticed: 0,
        currentStreak: 1,
      },
      {
        courseId: 'box',
        completedAt: '2026-06-05T12:00:00.000Z',
        durationMinutes: 2,
        uniquePoseSlugs: 0,
        modality: 'breathe',
      }
    )
    expect(badges).toContain('first_breathe')
  })

  it('does not re-award first_breathe', () => {
    const badges = computeNewBadges(
      {
        badgesEarned: ['first_breathe'],
        completedSessions: [
          {
            completedAt: '2026-06-04T12:00:00.000Z',
            modality: 'breathe',
          },
        ],
        totalMinutesPracticed: 2,
        currentStreak: 2,
      },
      {
        courseId: 'coherent',
        completedAt: '2026-06-05T12:00:00.000Z',
        durationMinutes: 2,
        uniquePoseSlugs: 0,
        modality: 'breathe',
      }
    )
    expect(badges).not.toContain('first_breathe')
  })
})
