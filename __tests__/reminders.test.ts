import AsyncStorage from '@react-native-async-storage/async-storage'
import { RESET_BY_ID } from '../moment/content/resets'
import { planTriggers } from '../services/notifications/nativeReminders'
import {
  DEFAULT_REMINDERS,
  firesOnDay,
  loadReminders,
  MAX_REMINDERS,
  migrateReminders,
  REMINDER_MOMENTS,
} from '../services/notifications/reminders'

describe('workday reminders', () => {
  it('every reminder moment opens a real reset', () => {
    for (const m of REMINDER_MOMENTS) {
      expect(RESET_BY_ID[m.trackId]).toBeDefined()
    }
  })
  it('ships three sensible defaults, all off', () => {
    expect(DEFAULT_REMINDERS).toHaveLength(MAX_REMINDERS)
    expect(DEFAULT_REMINDERS.map((r) => r.momentId)).toEqual([
      'before-meeting',
      'mid-afternoon',
      'wind-down',
    ])
    expect(DEFAULT_REMINDERS.every((r) => !r.on)).toBe(true)
    expect(DEFAULT_REMINDERS.every((r) => r.minutes >= 6 * 60 && r.minutes < 23 * 60)).toBe(true)
  })
  it('keeps an older two-reminder install and adds the third default', () => {
    const old = [
      { id: 'r1', momentId: 'before-meeting', minutes: 600, on: true },
      { id: 'r2', momentId: 'end-of-day', minutes: 1080, on: true },
    ]
    const m = migrateReminders(old)
    expect(m).toHaveLength(3)
    expect(m[0].on && m[1].on).toBe(true)
    expect(m[2].id).toBe('r3')
  })
  it('loads defaults when nothing is saved', async () => {
    await AsyncStorage.clear()
    expect(await loadReminders()).toHaveLength(3)
  })
  it('weekdays-only skips Saturday and Sunday', () => {
    expect(firesOnDay({ weekdaysOnly: true }, new Date(2026, 9, 17))).toBe(false)
    expect(firesOnDay({ weekdaysOnly: true }, new Date(2026, 9, 16))).toBe(true)
    expect(firesOnDay({ weekdaysOnly: false }, new Date(2026, 9, 17))).toBe(true)
  })
  it('plans native triggers: five weekly for weekdays, one daily otherwise', () => {
    const wk = planTriggers(15 * 60 + 30, true)
    expect(wk).toHaveLength(5)
    expect(wk.every((t) => t.kind === 'weekly' && t.hour === 15 && t.minute === 30)).toBe(true)
    expect(planTriggers(21 * 60 + 5, false)).toEqual([{ kind: 'daily', hour: 21, minute: 5 }])
  })
})
