import { RESET_BY_ID } from '../moment/content/resets'
import {
  isWeekEnd,
  MOOD_NEXT_STEP,
  summariseWeek,
  suggestNextStep,
  trendLine,
  weekStartOf,
} from '../moment/logic/weekCard'
import type { ResetEntry } from '../moment/state/resetStore'

const e = (day: string, o: Partial<ResetEntry> = {}): ResetEntry => ({
  id: 'x',
  day,
  at: 0,
  ...o,
})
// Fri 16 Oct 2026. Week = Mon 12 – Sun 18. Last week = 5 – 11.
const FRI = new Date(2026, 9, 16, 10)

describe('your week card', () => {
  it('week starts on Monday', () => {
    expect(weekStartOf(new Date(2026, 9, 18)).getDate()).toBe(12) // Sunday
    expect(weekStartOf(FRI).getDate()).toBe(12)
  })
  it('shows only on Fri, Sat, Sun', () => {
    expect(isWeekEnd(FRI)).toBe(true)
    expect(isWeekEnd(new Date(2026, 9, 14))).toBe(false)
  })
  it('with no data says nothing and is not "enough"', () => {
    const w = summariseWeek([], FRI)
    expect(w).toMatchObject({ resets: 0, days: 0, minutes: 0, trend: null, enough: false })
    expect(trendLine(w)).toBeNull()
  })
  it('counts only this week and only what was logged', () => {
    const log = [
      e('2026-10-12', { sec: 60, moodBefore: 'drained', outcome: 'better' }),
      e('2026-10-12', { sec: 90, moodBefore: 'drained', outcome: 'same' }),
      e('2026-10-14', { sec: 60, moodBefore: 'scattered' }),
      e('2026-10-08', { sec: 600 }),
    ]
    const w = summariseWeek(log, FRI)
    expect(w).toMatchObject({
      resets: 3,
      days: 2,
      minutes: 4,
      rated: 2,
      better: 1,
      topMood: 'drained',
    })
    expect(w.enough).toBe(true)
    expect(trendLine(w)).toBe('You felt better after 1 of 2 resets this week.')
  })
  it('gives a trend only with enough answers in both weeks', () => {
    const mk = (day: string, o: ResetEntry['outcome']) => e(day, { outcome: o })
    const log = [
      mk('2026-10-06', 'same'),
      mk('2026-10-07', 'same'),
      mk('2026-10-08', 'better'),
      mk('2026-10-12', 'better'),
      mk('2026-10-13', 'better'),
      mk('2026-10-14', 'better'),
    ]
    expect(summariseWeek(log, FRI).trend).toBe('up')
    expect(summariseWeek(log.slice(1), FRI).trend).toBeNull()
  })
  it('next step: mood-matched when playable, otherwise the quick reset', () => {
    const w = summariseWeek(
      [
        e('2026-10-12', { moodBefore: 'overwhelmed' }),
        e('2026-10-13', { moodBefore: 'overwhelmed' }),
      ],
      FRI
    )
    expect(suggestNextStep(w, () => true).trackId).toBe('too-much-to-do')
    expect(suggestNextStep(w, () => false).trackId).toBe('just-need-a-reset')
    expect(suggestNextStep(summariseWeek([], FRI), () => true).trackId).toBe('just-need-a-reset')
  })
  it('every suggested reset exists', () => {
    for (const id of Object.values(MOOD_NEXT_STEP)) {
      expect(RESET_BY_ID[id]).toBeDefined()
    }
  })
})
