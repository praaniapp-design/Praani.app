import yoga, { completeSession } from '../redux/yogaSlice'
import { selectShowHomeStrip, membershipPromptInitialState } from '../redux/membershipPromptSlice'
import { summariseResets, type ResetEntry } from '../moment/state/resetStore'

const resetSession = (iso: string) =>
  completeSession({
    courseId: 'reset:too-much-to-do',
    completedAt: iso,
    durationMinutes: 1,
    uniquePoseSlugs: 0,
    modality: 'meditate',
  })

describe('guided reset completions count as practice', () => {
  it('streak, sessions and minutes move on a reset', () => {
    let s = yoga(undefined, { type: '@@init' })
    s = yoga(s, resetSession(new Date(2026, 9, 10, 9).toISOString()))
    s = yoga(s, resetSession(new Date(2026, 9, 11, 9).toISOString()))
    expect(s.completedSessions).toHaveLength(2)
    expect(s.completedSessions.every((x) => x.modality === 'meditate')).toBe(true)
    expect(s.totalMinutesPracticed).toBe(2)
    expect(s.currentStreak).toBe(2)
    // Resets don't pollute "recent yoga courses".
    expect(s.recentCourseIds).toEqual(['reset:too-much-to-do'])
  })

  it('a reset unlocks the soft membership strip (not only yoga)', () => {
    let s = yoga(undefined, { type: '@@init' })
    s = yoga(s, resetSession(new Date().toISOString()))
    expect(
      selectShowHomeStrip({
        billing: { isPro: false },
        membershipPrompt: { ...membershipPromptInitialState, appOpenCount: 2 },
        yoga: s,
      })
    ).toBe(true)
  })

  it('summarises mood before / outcome after for Progress', () => {
    const log: ResetEntry[] = [
      { id: 'a', day: '2026-10-05', at: 1, moodBefore: 'overwhelmed', outcome: 'better' },
      { id: 'b', day: '2026-10-11', at: 2, moodBefore: 'overwhelmed', outcome: 'same' },
      { id: 'c', day: '2026-10-11', at: 3, moodBefore: 'worried', outcome: 'better' },
      { id: 'd', day: '2026-10-11', at: 4 },
    ]
    expect(summariseResets(log, null)).toEqual({
      total: 4,
      answered: 3,
      better: 2,
      topMood: 'overwhelmed',
    })
    expect(summariseResets(log, '2026-10-10')).toEqual({
      total: 3,
      answered: 2,
      better: 1,
      topMood: 'overwhelmed',
    })
  })
})
