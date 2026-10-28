/**
 * User-set workday reminders (max 2 a day). Local only: times live on this device, no calendar, no server.
 * Web: a local notification fires while Praani is open or installed and running. The browser cannot wake a closed
 * page, so when we could not notify, the reminder shows on Home the next time Praani opens (dueOnOpen).
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'
import { WORKDAY_MOMENTS } from '../../moment/content/moments'
import { cancelNativeReminders, scheduleNativeReminders } from './nativeReminders'
import { requestNotificationPermission, showLocalNotification } from './pwaNotifications'

const KEY = 'praani_reminders_v1'
const SHOWN_KEY = 'praani_reminders_shown_v1'
const PREFS_KEY = 'praani_reminders_prefs_v1'
export const MAX_REMINDERS = 3

/**
 * Moments a reminder can point at. Extends the Home workday moments with two time-of-day ones,
 * so the three defaults (pre-meeting, mid-afternoon, wind-down) all resolve to a real reset.
 */
export const REMINDER_MOMENTS: readonly { id: string; label: string; trackId: string }[] = [
  ...WORKDAY_MOMENTS.map((m) => ({ id: m.id, label: m.label, trackId: m.trackId })),
  { id: 'mid-afternoon', label: 'Mid-afternoon', trackId: 'get-the-afternoon-back' },
  { id: 'wind-down', label: 'Wind-down', trackId: 'before-sleep-park-tomorrow' },
  { id: 'usual-time', label: 'Your usual tough moment', trackId: 'just-need-a-reset' },
]

export const reminderMomentLabel = (id: string): string =>
  REMINDER_MOMENTS.find((m) => m.id === id)?.label ?? 'Reminder'
export const reminderTrackId = (id: string): string =>
  REMINDER_MOMENTS.find((m) => m.id === id)?.trackId ?? 'just-need-a-reset'

export interface ReminderPrefs {
  /** Mon–Fri only (default). false = every day. */
  weekdaysOnly: boolean
}
export const DEFAULT_PREFS: ReminderPrefs = { weekdaysOnly: true }

export async function loadReminderPrefs(): Promise<ReminderPrefs> {
  try {
    const raw = await AsyncStorage.getItem(PREFS_KEY)
    const v = raw ? (JSON.parse(raw) as Partial<ReminderPrefs>) : {}
    return { weekdaysOnly: v.weekdaysOnly !== false }
  } catch {
    return { ...DEFAULT_PREFS }
  }
}

export async function saveReminderPrefs(p: ReminderPrefs): Promise<void> {
  await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(p))
  const list = await loadReminders()
  await syncAllReminders(list, p)
}

/** Is a reminder due on this calendar day, given prefs? */
export function firesOnDay(prefs: ReminderPrefs, d: Date): boolean {
  const wd = d.getDay()
  return !prefs.weekdaysOnly || (wd >= 1 && wd <= 5)
}

export interface Reminder {
  id: string
  /** Index into WORKDAY_MOMENTS ids, or 'custom'. */
  momentId: string
  /** Minutes after midnight, local time. */
  minutes: number
  on: boolean
}

/** Sensible defaults: before the late-morning meetings, the afternoon dip, and the wind-down. All start off. */
export const DEFAULT_REMINDERS: Reminder[] = [
  { id: 'r1', momentId: 'before-meeting', minutes: 10 * 60 + 45, on: false },
  { id: 'r2', momentId: 'mid-afternoon', minutes: 15 * 60 + 30, on: false },
  { id: 'r3', momentId: 'wind-down', minutes: 21 * 60 + 30, on: false },
]

/** Older installs saved two reminders; keep them and add the missing defaults up to MAX_REMINDERS. */
export function migrateReminders(saved: Reminder[]): Reminder[] {
  const out = saved.slice(0, MAX_REMINDERS).map((r) => ({ ...r }))
  for (const d of DEFAULT_REMINDERS) {
    if (out.length >= MAX_REMINDERS) {
      break
    }
    if (!out.some((r) => r.id === d.id)) {
      out.push({ ...d })
    }
  }
  return out
}

export async function loadReminders(): Promise<Reminder[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    if (!raw) {
      return DEFAULT_REMINDERS.map((r) => ({ ...r }))
    }
    const parsed = JSON.parse(raw) as Reminder[]
    return Array.isArray(parsed) && parsed.length
      ? migrateReminders(parsed)
      : DEFAULT_REMINDERS.map((r) => ({ ...r }))
  } catch {
    return DEFAULT_REMINDERS.map((r) => ({ ...r }))
  }
}

export async function saveReminders(list: Reminder[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX_REMINDERS)))
  await syncAllReminders(list)
}

/** Re-schedule everything that can fire: native local notifications, or web timers while open. */
export async function syncAllReminders(list: Reminder[], prefs?: ReminderPrefs): Promise<void> {
  const p = prefs ?? (await loadReminderPrefs())
  scheduleReminderTimers(list, reminderMomentLabel, new Date(), p)
  if (Platform.OS !== 'web') {
    await scheduleNativeReminders(
      list
        .filter((r) => r.on)
        .map((r) => ({
          id: r.id,
          minutes: r.minutes,
          title: reminderMomentLabel(r.momentId),
          trackId: reminderTrackId(r.momentId),
        })),
      p.weekdaysOnly
    )
  }
}

export { cancelNativeReminders }

export function formatMinutes(m: number): string {
  const h = Math.floor(m / 60) % 24
  const mm = m % 60
  const ap = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(mm).padStart(2, '0')} ${ap}`
}

export function reminderCopy(momentLabel: string): { title: string; body: string } {
  return { title: momentLabel, body: 'A short reset is ready when you are.' }
}

export function notificationsSupported(): boolean {
  if (Platform.OS !== 'web') {
    return true
  }
  return typeof window !== 'undefined' && 'Notification' in window
}

export function notificationsBlocked(): boolean {
  return (
    Platform.OS === 'web' && notificationsSupported() && Notification.permission === 'denied'
  )
}

export async function enableReminderNotifications(): Promise<boolean> {
  if (Platform.OS !== 'web') {
    const { requestNativeReminderPermission } = await import('./nativeReminders')
    return requestNativeReminderPermission()
  }
  return requestNotificationPermission()
}

let timers: ReturnType<typeof setTimeout>[] = []

/** Set today's remaining timers (only live while the page is open). */
export function scheduleReminderTimers(
  list: Reminder[],
  labelFor: (momentId: string) => string = () => 'Reminder',
  now: Date = new Date(),
  prefs: ReminderPrefs = DEFAULT_PREFS
): void {
  timers.forEach(clearTimeout)
  timers = []
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return
  }
  if (!firesOnDay(prefs, now)) {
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
  if (!firesOnDay(await loadReminderPrefs(), now)) {
    return null
  }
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
