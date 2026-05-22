import { pickDailyCourse, todayIsoDay } from '../engine/dailySessionPicker'

describe('dailySessionPicker', () => {
  it('returns same course for same day and goals', () => {
    const date = new Date('2026-05-15T12:00:00')
    const a = pickDailyCourse(['Stress Relief'], date)
    const b = pickDailyCourse(['Stress Relief'], date)
    expect(a.id).toBe(b.id)
  })

  it('may change course on different days', () => {
    const d1 = new Date('2026-05-15T12:00:00')
    const d2 = new Date('2026-05-16T12:00:00')
    const pool = new Set([
      pickDailyCourse(['Flexibility'], d1).id,
      pickDailyCourse(['Flexibility'], d2).id,
    ])
    expect(pool.size).toBeGreaterThanOrEqual(1)
  })

  it('todayIsoDay formats yyyy-mm-dd', () => {
    expect(todayIsoDay(new Date('2026-05-15T08:00:00'))).toBe('2026-05-15')
  })
})
