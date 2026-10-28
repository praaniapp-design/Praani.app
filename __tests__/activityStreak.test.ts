import AsyncStorage from '@react-native-async-storage/async-storage'
import { activityDays, loadActivity, logActivity, streakFrom } from '../moment/logic/activityStreak'

const at = (iso: string) => new Date(iso).getTime()
const now = new Date('2026-10-28T12:00:00+05:30')

describe('activity streak (real logs only)', () => {
  it('unions every source: sessions, resets, bookends, desk, meeting, voice', () => {
    const days = activityDays(
      ['2026-10-28T08:00:00+05:30'], // breathe/yoga session (ISO)
      [at('2026-10-27T10:00:00+05:30')], // reset / minute button
      [at('2026-10-26T09:30:00+05:30'), at('2026-10-26T18:00:00+05:30')] // bookends + desk
    )
    expect(days.size).toBe(3)
    expect(streakFrom(days, now)).toBe(3)
  })
  it('keeps the streak until today is over, breaks on a gap', () => {
    expect(streakFrom(activityDays([at('2026-10-27T10:00:00+05:30')]), now)).toBe(1)
    expect(streakFrom(activityDays([at('2026-10-26T10:00:00+05:30')]), now)).toBe(0)
    expect(streakFrom(new Set(), now)).toBe(0)
  })
  it('uses India day boundaries', () => {
    // 23:30 IST on the 27th is 18:00 UTC: still the 27th
    expect([...activityDays([at('2026-10-27T18:00:00Z')])]).toEqual(['2026-10-27'])
  })
  it('logs and reloads guided-voice completions', async () => {
    await AsyncStorage.clear()
    await logActivity('voice', 'script:bookend-start', 123)
    expect(await loadActivity()).toEqual([{ kind: 'voice', id: 'script:bookend-start', at: 123 }])
  })
})
