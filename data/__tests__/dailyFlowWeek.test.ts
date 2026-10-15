import { getAllTechniques } from '../breathingTechniques'
import { WEEKLY_DAILY_FLOW, getDailyFlowForWeekday, getTodayDailyFlow } from '../dailyFlowWeek'
import { getBundledEssentialsCatalog } from '../../services/listen/listenEssentialsLoader'
import { YOGA_COURSES } from '../yoga-courses'

describe('WEEKLY_DAILY_FLOW content integrity', () => {
  it('has exactly 7 days Mon–Sun', () => {
    expect(WEEKLY_DAILY_FLOW).toHaveLength(7)
    expect(WEEKLY_DAILY_FLOW.map((d) => d.weekdayIndex)).toEqual([0, 1, 2, 3, 4, 5, 6])
  })

  it('each day is breathe → yoga → walk, with no third-party video', () => {
    WEEKLY_DAILY_FLOW.forEach((day) => {
      expect(day.steps.map((st) => st.modality)).toEqual(['breathe', 'yoga', 'walk'])
      expect(day.title.length).toBeGreaterThan(0)
      expect(day.subtitle.length).toBeGreaterThan(0)
      expect(day.subtitle).not.toMatch(/video/i)
    })
  })

  it('references only known catalog ids', () => {
    const techniqueIds = new Set(getAllTechniques().map((t) => t.id))
    const courseIds = new Set(YOGA_COURSES.map((c) => c.id))
    const listenIds = new Set(getBundledEssentialsCatalog().sessions.map((s) => s.id))

    for (const day of WEEKLY_DAILY_FLOW) {
      for (const step of day.steps) {
        if (step.modality === 'breathe') {
          expect(techniqueIds.has(step.techniqueId)).toBe(true)
          expect(step.durationSec).toBeGreaterThan(0)
        } else if (step.modality === 'yoga') {
          expect(courseIds.has(step.courseId)).toBe(true)
        } else if (step.modality === 'guided_video') {
          throw new Error('daily flow must not contain third-party video')
        } else if (step.modality === 'walk') {
          expect(step.targetMinutes).toBeGreaterThan(0)
        } else if (step.modality === 'listen') {
          expect(listenIds.has(step.soundTrackId)).toBe(true)
        }
      }
    }
  })

  it('getDailyFlowForWeekday and getTodayDailyFlow resolve', () => {
    expect(getDailyFlowForWeekday(0).weekdayIndex).toBe(0)
    expect(getDailyFlowForWeekday(6).weekdayIndex).toBe(6)
    expect(getDailyFlowForWeekday(7).weekdayIndex).toBe(0)
    const today = getTodayDailyFlow()
    expect(today.steps).toHaveLength(3)
  })
})
