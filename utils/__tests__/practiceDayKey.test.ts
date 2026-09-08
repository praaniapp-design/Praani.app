import { practiceDayKey } from '../practiceDayKey'

describe('practiceDayKey', () => {
  it('uses Asia/Kolkata for late-evening UTC timestamps', () => {
    // 2026-09-08 22:30 UTC = 2026-09-09 04:00 IST
    expect(practiceDayKey('2026-09-08T22:30:00.000Z')).toBe('2026-09-09')
  })

  it('keeps the same calendar day for mid-day IST', () => {
    // 2026-09-08 06:30 UTC = 2026-09-08 12:00 IST
    expect(practiceDayKey('2026-09-08T06:30:00.000Z')).toBe('2026-09-08')
  })
})
