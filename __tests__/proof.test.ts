import { proofChips, resetStreak } from '../moment/logic/proof'
import type { ResetEntry } from '../moment/state/resetStore'

const e = (day: string, outcome?: 'better' | 'same', sec = 60): ResetEntry => ({
  id: 'x',
  day,
  at: 1,
  outcome,
  sec,
})
const now = new Date(2026, 9, 11, 15)

describe('proof chips use only real local data', () => {
  it('nothing before the first reset', () => expect(proofChips([], now)).toEqual([]))
  it('first reset → count + minutes', () =>
    expect(proofChips([e('2026-10-11')], now)[0].text).toBe('1 reset done · 1 min'))
  it('felt-better ratio from answered outcomes', () => {
    const log = [
      e('2026-10-09', 'better'),
      e('2026-10-10', 'same'),
      e('2026-10-11', 'better'),
      e('2026-10-11'),
    ]
    expect(proofChips(log, now).map((p) => p.text)).toEqual([
      'You felt better after 2 of 3 resets',
      '3 days in a row',
    ])
  })
  it('streak counts through yesterday when today is not done yet', () => {
    expect(resetStreak([e('2026-10-09'), e('2026-10-10')], now)).toBe(2)
    expect(resetStreak([e('2026-10-08'), e('2026-10-10')], now)).toBe(1)
  })
})

import { clockLabel, pickReason } from '../moment/logic/reason'
import { pickReset } from '../moment/logic/routeReset'
describe('pick reason', () => {
  it('clock labels', () => {
    expect(clockLabel(new Date(2026, 9, 7, 15))).toBe('3 pm')
    expect(clockLabel(new Date(2026, 9, 7, 0))).toBe('12 am')
    expect(clockLabel(new Date(2026, 9, 7, 12))).toBe('12 pm')
  })
  it('afternoon: picked line + because (duration lives on the Begin pill)', () => {
    const d = new Date(2026, 9, 7, 15)
    const r = pickReason(pickReset(d), d)
    expect(r.picked).toBe('Praani picked this for your 3 pm')
    expect(r.because).toMatch(/^Because afternoons dip$/)
  })
  it('Monday morning weekly hero', () => {
    const d = new Date(2026, 9, 12, 8)
    expect(pickReason(pickReset(d), d).because).toMatch(/^Because Mondays start heavy/)
  })
})
