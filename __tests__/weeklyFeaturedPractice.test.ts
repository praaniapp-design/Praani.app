import { getTechniqueById } from '../data/breathingTechniques'
import { getYogaCourseById } from '../data/yoga-data'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import {
  WEEKLY_FEATURED,
  mondayBasedWeekdayIndex,
  resolveFeaturedPractice,
  weeklyFeaturedStrip,
} from '../data/weeklyFeaturedPractice'

function dateOnWeekday(mondayBasedIndex: number, hour = 9): Date {
  // 2026-08-10 is a Monday
  const base = new Date('2026-08-10T12:00:00')
  base.setDate(base.getDate() + mondayBasedIndex)
  base.setHours(hour, 0, 0, 0)
  return base
}

describe('weekly featured practice', () => {
  it('maps JS Sunday→Saturday onto Monday-based indices', () => {
    expect(mondayBasedWeekdayIndex(new Date('2026-08-10T12:00:00'))).toBe(0) // Mon
    expect(mondayBasedWeekdayIndex(new Date('2026-08-16T12:00:00'))).toBe(6) // Sun
  })

  it('returns 7 unique daytime modalities across the week', () => {
    const modalities = WEEKLY_FEATURED.map((d) => d.day.modality)
    expect(modalities).toEqual([
      'yoga',
      'breathe',
      'yoga',
      'meditate',
      'breathe',
      'yoga',
      'meditate',
    ])
  })

  it('Monday morning is energy yoga; Monday evening is unwind yoga', () => {
    const am = resolveFeaturedPractice(dateOnWeekday(0, 8), 'morning')
    const eve = resolveFeaturedPractice(dateOnWeekday(0, 20), 'evening')
    expect(am.modality).toBe('yoga')
    expect(am.route).toBe('GuidedSession')
    expect((am.params as { courseId: string }).courseId).toBe('energy-quick-8')
    expect(eve.modality).toBe('yoga')
    expect((eve.params as { courseId: string }).courseId).toBe('evening-unwind')
    expect(am.title).not.toBe(eve.title)
  })

  it('Tuesday daytime is breathe, not the same as evening breathe', () => {
    const am = resolveFeaturedPractice(dateOnWeekday(1, 10), 'morning')
    const night = resolveFeaturedPractice(dateOnWeekday(1, 22), 'night')
    expect(am.route).toBe('BreathingSession')
    expect(night.route).toBe('BreathingSession')
    expect((am.params as { techniqueId: string }).techniqueId).toBe('box')
    expect((night.params as { techniqueId: string }).techniqueId).toBe('long-exhale')
  })

  it('eyebrow encodes day number and modality', () => {
    const thu = resolveFeaturedPractice(dateOnWeekday(3, 9), 'morning')
    expect(thu.eyebrow).toBe('DAY 4 · MEDITATE')
    expect(thu.dayNumber).toBe(4)
  })

  it('week strip marks today and covers Mon–Sun', () => {
    const strip = weeklyFeaturedStrip(dateOnWeekday(2, 9))
    expect(strip).toHaveLength(7)
    expect(strip.filter((d) => d.isToday)).toHaveLength(1)
    expect(strip.find((d) => d.isToday)?.weekdayIndex).toBe(2)
  })

  it('all yoga courseIds resolve', () => {
    for (const day of WEEKLY_FEATURED) {
      for (const slot of [day.day, day.evening]) {
        if (slot.courseId) {
          expect(getYogaCourseById(slot.courseId)).toBeTruthy()
        }
      }
    }
  })

  it('all breathe techniqueIds resolve', () => {
    for (const day of WEEKLY_FEATURED) {
      for (const slot of [day.day, day.evening]) {
        if (slot.techniqueId) {
          expect(getTechniqueById(slot.techniqueId)).toBeTruthy()
        }
      }
    }
  })

  it('all essentials ids resolve', () => {
    const ids = new Set(getBundledEssentialsCatalog().sessions.map((s) => s.id))
    for (const day of WEEKLY_FEATURED) {
      for (const slot of [day.day, day.evening]) {
        if (slot.essentialsId) {
          expect(ids.has(slot.essentialsId)).toBe(true)
        }
      }
    }
  })

  it('afternoon uses daytime slot (not evening)', () => {
    const aft = resolveFeaturedPractice(dateOnWeekday(0, 14), 'afternoon')
    expect((aft.params as { courseId: string }).courseId).toBe('energy-quick-8')
  })
})
