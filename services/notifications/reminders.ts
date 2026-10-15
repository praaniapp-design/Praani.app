/**
 * User-set workday reminders (max 2 a day). Local only: times live on this device, no calendar, no server.
 * Web: a local notification fires while Praani is open or installed and running. The browser cannot wake a closed
 * page, so when we could not notify, the reminder shows on Home the next time Praani opens (dueOnOpen).
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'
import { requestNotificationPermission, showLocalNotification } from './pwaNotifications'

const KEY = 'praani_reminders_v1'
const SHOWN_KEY = 'praani_reminders_shown_v1'
export const MAX_REMINDERS = 2

export interface Reminder {
  id: string
  /** Index into WORKDAY_MOMENTS ids, or 'custom'. */
  momentId: string
  /** Minutes after midnight, local time. */
  minutes: number
  on: boolean
}

export const DEFAULT_REMINDERS: Reminder[] = [
  { id: 'r1', momentId: 'before-meeting', minutes: 14 * 60 + 45, on: false },
  { id: 'r2', momentId: 'end-of-day', minutes: 18 * 60, on: false },
]

export async function loadReminders(): Promise<Reminder[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    if (!raw) {
      return DEFAULT_REMINDERS.map((r) => ({ ...r }))
    }
    const parsed = JSON.parse(raw) as Reminder[]
    return Array.isArray(parsed) && parsed.length
      ? parsed.slice(0, MAX_REMINDERS)
      : DEFAULT_REMINDERS.map((r) => ({ ...r }))
  } catch {
    return DEFAULT_REMINDERS.map((r) => ({ ...r }))
  }
}

export async function saveReminders(list: Reminder[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX_REMINDERS)))
  scheduleReminderTimers(list)
}

export function formatMinutes(m: number): string {
  const h = Math.floor(m / 60) % 24
  const mm = m % 60
  const ap = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(mm).padStart(2, '0')} ${ap}`
}

export function reminderCopy(momentLabel: string): { title: string; body: string } {
  return { title: momentLabel, body: 'A one-minute reset is ready when you are.' }
}

export function notificationsSupported(): boolean {
  return Platform.OS === 'web' && typeof window !== 'undefined' && 'Notification' in window
}

export function notificationsBlocked(): boolean {
  return notificationsSupported() && Notification.permission === 'denied'
}

export async function enableReminderNotifications(): Promise<boolean> {
  return requestNotificationPermission()
}

let timers: ReturnType<typeof setTimeout>[] = []

/** Set today's remaining timers (only live while the page is open). */
export function scheduleReminderTimers(
  list: Reminder[],
  labelFor: (momentId: string) => string = () => 'Reminder',
  now: Date = new Date()
): void {
  timers.forEach(clearTimeout)
  timers = []
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return
  }
  const nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60
  for (const r of list) {
    if (!r.on || r.minutes <= nowMin) {
      continue
    }
    const delay = (r.minutes - nowMin) * 60_000
    timers.push(
      setTimeout(() => {
        const c = reminderCopy(labelFor(r.momentId))
        showLocalNotification(c.title, c.body, `reminder-${r.id}`)
        void markShown(r.id, new Date())
      }, delay)
    )
  }
}

async function markShown(id: string, d: Date): Promise<void> {
  const day = d.toDateString()
  try {
    const raw = (await AsyncStorage.getItem(SHOWN_KEY)) || '{}'
    const o = JSON.parse(raw) as Record<string, string>
    o[id] = day
    await AsyncStorage.setItem(SHOWN_KEY, JSON.stringify(o))
  } catch {
    /* ignore */
  }
}

/** A reminder whose time passed in the last 3 hours today and was never shown: Home shows it as a card. */
export async function dueOnOpen(now: Date = new Date()): Promise<Reminder | null> {
  const list = await loadReminders()
  let shown: Record<string, string> = {}
  try {
    shown = JSON.parse((await AsyncStorage.getItem(SHOWN_KEY)) || '{}')
  } catch {
    shown = {}
  }
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const due = list
    .filter(
      (r) =>
        r.on &&
        r.minutes <= nowMin &&
        nowMin - r.minutes <= 180 &&
        shown[r.id] !== now.toDateString()
    )
    .sort((a, b) => b.minutes - a.minutes)[0]
  return due ?? null
}

export async function dismissDue(id: string, now: Date = new Date()): Promise<void> {
  await markShown(id, now)
}
