/**
 * Smart once-a-day reminder: learned from when this person actually opens a reset (usualStressHour), it
 * turns on one reminder ten minutes before. Uses the existing local reminders (max 3), replacing the
 * first one that is off, so it never adds a second daily ping for the same hour.
 */
import {
  enableReminderNotifications,
  loadReminders,
  saveReminders,
  syncAllReminders,
} from '../../../services/notifications/reminders'

export async function addReminderAt(minutes: number): Promise<void> {
  const m = ((minutes % 1440) + 1440) % 1440
  const list = await loadReminders()
  if (list.some((r) => r.on && Math.abs(r.minutes - m) < 45)) return
  const idx = Math.max(
    0,
    list.findIndex((r) => !r.on)
  )
  const next = list.map((r, i) =>
    i === idx ? { ...r, momentId: 'usual-time', minutes: m, on: true } : r
  )
  await saveReminders(next)
  await enableReminderNotifications().catch(() => false)
  await syncAllReminders(next).catch(() => undefined)
}
