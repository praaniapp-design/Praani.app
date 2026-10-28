/** Builds the server push schedule from on-phone reminder settings. Pure, for tests. */
import type { Reminder, ReminderPrefs } from './reminders'

export interface PushPrefs {
  checkInOn: boolean
  checkInMinutes: number
  deskEveryMin: 0 | 30 | 45 | 60 | 90
  workStart: number
  workEnd: number
}
export const DEFAULT_PUSH_PREFS: PushPrefs = {
  checkInOn: true,
  checkInMinutes: 13 * 60,
  deskEveryMin: 60,
  workStart: 9 * 60 + 30,
  workEnd: 18 * 60 + 30,
}

export function buildPushSchedule(
  list: Reminder[],
  prefs: ReminderPrefs,
  push: PushPrefs,
  label: (id: string) => string,
  tzOffsetMin = -new Date().getTimezoneOffset()
) {
  const reminders = list
    .filter((r) => r.on)
    .map((r) => ({
      minutes: r.minutes,
      title: label(r.momentId),
      body: 'One minute to reset. Tap to start.',
      url: '/',
    }))
  if (push.checkInOn) {
    reminders.push({
      minutes: push.checkInMinutes,
      title: 'How are you, really?',
      body: 'Ten-second check-in. Mood, then energy.',
      url: '/check-in',
    })
  }
  return {
    reminders: reminders.slice(0, 4),
    weekdaysOnly: prefs.weekdaysOnly,
    deskEveryMin: push.deskEveryMin,
    workStart: push.workStart,
    workEnd: push.workEnd,
    tzOffsetMin,
  }
}
