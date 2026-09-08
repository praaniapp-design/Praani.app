import { mergeSliceState } from '../mergeUserState'
import type { YogaState } from '../../../redux/yogaSlice'
import type { HabitsState } from '../../../redux/habitsSlice'

describe('mergeSliceState', () => {
  it('keeps offline yoga sessions when cloud is newer', () => {
    const local: YogaState = {
      completedSessions: [
        {
          courseId: 'local-only',
          completedAt: '2026-09-08T02:00:00.000Z',
          durationMinutes: 10,
          uniquePoseSlugs: 3,
        },
      ],
      favoriteCourseIds: ['a'],
      totalMinutesPracticed: 10,
      currentStreak: 1,
      lastPracticeDay: '2026-09-08',
      badgesEarned: [],
      preferredGoals: ['Stress Relief'],
      recentCourseIds: ['local-only'],
      activeProgram: null,
      dailyDismissedDay: null,
    }
    const cloud = {
      completedSessions: [
        {
          courseId: 'cloud-only',
          completedAt: '2026-09-07T10:00:00.000Z',
          durationMinutes: 15,
          uniquePoseSlugs: 4,
        },
      ],
      favoriteCourseIds: ['b'],
      totalMinutesPracticed: 15,
      currentStreak: 2,
      lastPracticeDay: '2026-09-07',
      badgesEarned: ['first_session'],
      preferredGoals: ['Focus'],
      recentCourseIds: ['cloud-only'],
      activeProgram: null,
      dailyDismissedDay: null,
    }

    const merged = mergeSliceState('yoga', local, cloud) as unknown as YogaState
    expect(merged.completedSessions).toHaveLength(2)
    expect(merged.completedSessions.map((s) => s.courseId).sort()).toEqual([
      'cloud-only',
      'local-only',
    ])
    expect(merged.totalMinutesPracticed).toBe(25)
    expect(merged.favoriteCourseIds.sort()).toEqual(['a', 'b'])
    expect(merged.currentStreak).toBe(2)
  })

  it('unions habit completions across devices', () => {
    const local: HabitsState = {
      habits: [
        {
          id: 'h1',
          title: 'Water',
          icon: 'water-outline',
          colorKey: 'accent',
          createdAt: '2026-09-01T00:00:00.000Z',
          archived: false,
        },
      ],
      completions: { h1: ['2026-09-07'] },
    }
    const cloud: Partial<HabitsState> = {
      habits: [
        {
          id: 'h1',
          title: 'Water',
          icon: 'water-outline',
          colorKey: 'accent',
          createdAt: '2026-09-01T00:00:00.000Z',
          archived: false,
        },
        {
          id: 'h2',
          title: 'Walk',
          icon: 'leaf-outline',
          colorKey: 'rest',
          createdAt: '2026-09-02T00:00:00.000Z',
          archived: false,
        },
      ],
      completions: { h1: ['2026-09-08'], h2: ['2026-09-08'] },
    }

    const merged = mergeSliceState('habits', local, cloud) as unknown as HabitsState
    expect(merged.habits.map((h) => h.id).sort()).toEqual(['h1', 'h2'])
    expect(merged.completions.h1.sort()).toEqual(['2026-09-07', '2026-09-08'])
    expect(merged.completions.h2).toEqual(['2026-09-08'])
  })
})
