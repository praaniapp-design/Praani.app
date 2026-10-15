/**
 * Native (iOS / Android) workday reminders as LOCAL notifications: scheduled on the device, no server,
 * no push token, nothing leaves the phone. Web does not use this file (see reminders.ts + webPush.ts).
 *
 * expo-notifications is loaded lazily and every call is guarded, so a missing native module (Expo Go on
 * an old client, jest, web) degrades to "no native reminders" and never throws.
 */
import { Platform } from 'react-native'

const ID_PREFIX = 'praani-reminder-'
const CHANNEL_ID = 'reminders'

export interface NativeReminderInput {
  id: string
  minutes: number
  title: string
  /** Reset to open when the notification is tapped. */
  trackId: string
}

type NotificationsModule = typeof import('expo-notifications')

function load(): NotificationsModule | null {
  if (Platform.OS === 'web') {
    return null
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('expo-notifications') as NotificationsModule
  } catch {
    return null
  }
}

/** Weekdays Mon–Fri in expo's numbering (1 = Sunday … 7 = Saturday). */
export const WEEKDAY_NUMBERS = [2, 3, 4, 5, 6] as const

export type PlannedTrigger =
  | { kind: 'daily'; hour: number; minute: number }
  | { kind: 'weekly'; weekday: number; hour: number; minute: number }

/** Pure planning helper (unit-tested): which triggers one reminder needs. */
export function planTriggers(minutes: number, weekdaysOnly: boolean): PlannedTrigger[] {
  const hour = Math.floor(minutes / 60) % 24
  const minute = minutes % 60
  return weekdaysOnly
    ? WEEKDAY_NUMBERS.map((weekday) => ({ kind: 'weekly' as const, weekday, hour, minute }))
    : [{ kind: 'daily' as const, hour, minute }]
}

export async function requestNativeReminderPermission(): Promise<boolean> {
  const N = load()
  if (!N) {
    return false
  }
  try {
    if (Platform.OS === 'android') {
      await N.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Workday reminders',
        importance: N.AndroidImportance.DEFAULT,
      })
    }
    const cur = await N.getPermissionsAsync()
    if (cur.granted) {
      return true
    }
    if (!cur.canAskAgain) {
      return false
    }
    const next = await N.requestPermissionsAsync()
    return next.granted
  } catch {
    return false
  }
}

export async function cancelNativeReminders(): Promise<void> {
  const N = load()
  if (!N) {
    return
  }
  try {
    const all = await N.getAllScheduledNotificationsAsync()
    await Promise.all(
      all
        .filter((n) => n.identifier.startsWith(ID_PREFIX))
        .map((n) => N.cancelScheduledNotificationAsync(n.identifier))
    )
  } catch {
    /* ignore */
  }
}

/** Replace every Praani reminder with the given set. Safe to call repeatedly. */
export async function scheduleNativeReminders(
  list: NativeReminderInput[],
  weekdaysOnly: boolean
): Promise<void> {
  const N = load()
  if (!N) {
    return
  }
  await cancelNativeReminders()
  if (!list.length) {
    return
  }
  try {
    const perm = await N.getPermissionsAsync()
    if (!perm.granted) {
      return
    }
    for (const r of list) {
      for (const t of planTriggers(r.minutes, weekdaysOnly)) {
        const trigger =
          t.kind === 'daily'
            ? {
                type: N.SchedulableTriggerInputTypes.DAILY,
                hour: t.hour,
                minute: t.minute,
                channelId: CHANNEL_ID,
              }
            : {
                type: N.SchedulableTriggerInputTypes.WEEKLY,
                weekday: t.weekday,
                hour: t.hour,
                minute: t.minute,
                channelId: CHANNEL_ID,
              }
        await N.scheduleNotificationAsync({
          identifier: `${ID_PREFIX}${r.id}-${t.kind === 'weekly' ? t.weekday : 'd'}`,
          content: {
            title: r.title,
            body: 'A short reset is ready when you are.',
            data: { trackId: r.trackId, source: 'reminder' },
          },
          trigger,
        })
      }
    }
  } catch {
    /* scheduling is best effort */
  }
}

/** Subscribe to taps on a reminder; the callback gets the reset id to open. Returns an unsubscribe. */
export function onReminderTap(cb: (trackId: string) => void): () => void {
  const N = load()
  if (!N) {
    return () => undefined
  }
  try {
    N.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    })
    const sub = N.addNotificationResponseReceivedListener((resp) => {
      const id = resp.notification.request.content.data?.trackId
      if (typeof id === 'string' && id) {
        cb(id)
      }
    })
    return () => sub.remove()
  } catch {
    return () => undefined
  }
}
