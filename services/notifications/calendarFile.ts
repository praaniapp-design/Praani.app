/**
 * Reminders as a calendar file (.ics). A phone calendar can alert with Praani closed, no push permission and
 * no sign-in, so this is the dependable route on the web. Times are "floating": 3:30 pm wherever you are.
 */
import { Platform } from 'react-native'
import { AppConfig } from '../../constants/AppConfig'
import { reminderMomentLabel, type Reminder, type ReminderPrefs } from './reminders'

const two = (n: number) => String(n).padStart(2, '0')
const esc = (s: string) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/([,;])/g, '\\$1')
    .replace(/\n/g, '\\n')
const DAY_MS = 86400000

/** First day on or after `now` that the reminder should fire. */
function firstDay(r: Reminder, prefs: ReminderPrefs, now: Date): Date {
  let d = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (r.minutes <= now.getHours() * 60 + now.getMinutes()) d = new Date(d.getTime() + DAY_MS)
  while (prefs.weekdaysOnly && (d.getDay() === 0 || d.getDay() === 6)) {
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)
  }
  return d
}

export function buildRemindersIcs(
  list: Reminder[],
  prefs: ReminderPrefs,
  now: Date = new Date(),
  origin: string = AppConfig.siteUrl
): string {
  const stamp = `${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`
  const events = list
    .filter((r) => r.on)
    .flatMap((r) => {
      const d = firstDay(r, prefs, now)
      const start = `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}T${two(
        Math.floor(r.minutes / 60)
      )}${two(r.minutes % 60)}00`
      const title = esc(`${reminderMomentLabel(r.momentId)}: one minute with Praani`)
      return [
        'BEGIN:VEVENT',
        // Stable id: importing again after a change updates the entry in calendars that support it.
        `UID:praani-${r.id}@praani.app`,
        `DTSTAMP:${stamp}`,
        `SEQUENCE:${Math.floor(now.getTime() / 60000)}`,
        `DTSTART:${start}`,
        'DURATION:PT5M',
        prefs.weekdaysOnly ? 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' : 'RRULE:FREQ=DAILY',
        `SUMMARY:${title}`,
        `URL:${origin}/now`,
        'TRANSP:TRANSPARENT',
        'CLASS:PRIVATE',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${title}`,
        'TRIGGER:PT0M',
        'END:VALARM',
        'END:VEVENT',
      ]
    })
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Praani//Reminders//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

/** Hands the file to the browser, which offers it to the calendar app. Web only. */
export function downloadRemindersCalendar(list: Reminder[], prefs: ReminderPrefs): boolean {
  if (Platform.OS !== 'web' || typeof document === 'undefined' || !list.some((r) => r.on)) {
    return false
  }
  // eslint-disable-next-line no-undef
  const blob = new globalThis.Blob([buildRemindersIcs(list, prefs)], {
    type: 'text/calendar;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'praani-reminders.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
  return true
}
