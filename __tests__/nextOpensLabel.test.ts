import { nextOpensLabel, programStatus, enroll, completeDay } from '../moment/logic/programs'
import { PROGRAMS } from '../moment/content/programs'

describe('nextOpensLabel matches unlock logic', () => {
  it('no unlockHour → next calendar day', () => {
    expect(nextOpensLabel({})).toBe('tomorrow')
  })
  it('unlockHour 17 → tomorrow at 5 pm', () => {
    expect(nextOpensLabel({ unlockHour: 17 })).toBe('tomorrow at 5 pm')
  })
  it('a day done today stays closed until the next local day, then opens', () => {
    const p = PROGRAMS.find((x) => x.unlockHour === undefined)!
    const d1 = new Date(2026, 9, 15, 9, 0)
    const e = completeDay(p, enroll(p, d1), 1, d1)
    expect(programStatus(p, e, new Date(2026, 9, 15, 23, 59)).openNow).toBe(false)
    expect(programStatus(p, e, new Date(2026, 9, 16, 0, 1)).openNow).toBe(true)
  })
})
