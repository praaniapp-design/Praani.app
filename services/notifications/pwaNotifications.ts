import { Platform } from 'react-native'
import { practiceDayKey } from '../../utils/practiceDayKey'

const STREAK_KEY = 'praani_last_streak_reminder'
const MORNING_KEY = 'praani_morning_reminder'

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return false
  }
  if (!('Notification' in window)) {
    return false
  }
  if (Notification.permission === 'granted') {
    return true
  }
  if (Notification.permission === 'denied') {
    return false
  }
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export function showLocalNotification(title: string, body: string, tag?: string): void {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return
  }
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return
  }
  try {
    new Notification(title, { body, tag, icon: '/favicon.png' })
  } catch {
    /* ignore */
  }
}

export function scheduleStreakSaveReminder(streak: number): void {
  if (streak < 2) {
    return
  }
  const today = practiceDayKey()
  const last = typeof localStorage !== 'undefined' ? localStorage.getItem(STREAK_KEY) : null
  if (last === today) {
    return
  }
  const hour = new Date().getHours()
  if (hour < 18) {
    return
  }
  showLocalNotification(
    'Save your streak',
    `Practice for 5 minutes tonight to keep your ${streak}-day streak.`,
    'streak-save'
  )
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STREAK_KEY, today)
  }
}

const WIND_DOWN_KEY = 'praani_wind_down_reminder'

/** Schedule a one-shot style evening nudge (web local notification when permitted). */
export async function scheduleWindDownReminder(hour = 21): Promise<boolean> {
  const granted = await requestNotificationPermission()
  if (!granted) {
    return false
  }
  const now = new Date()
  const target = new Date(now)
  target.setHours(hour, 0, 0, 0)
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1)
  }
  const delayMs = target.getTime() - now.getTime()
  const today = practiceDayKey(now)
  if (typeof localStorage !== 'undefined') {
    const last = localStorage.getItem(WIND_DOWN_KEY)
    if (last === today) {
      return true
    }
    localStorage.setItem(WIND_DOWN_KEY, today)
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.setTimeout(() => {
      showLocalNotification(
        'Wind down',
        'Your evening reset is ready — 2 minutes to close the workday.',
        'wind-down'
      )
    }, Math.min(delayMs, 86_400_000))
  }
  return true
}

export function scheduleMorningReminder(displayName?: string | null): void {
  const today = practiceDayKey()
  const last = typeof localStorage !== 'undefined' ? localStorage.getItem(MORNING_KEY) : null
  if (last === today) {
    return
  }
  const hour = new Date().getHours()
  if (hour < 7 || hour > 10) {
    return
  }
  const who = displayName?.trim() ? displayName.trim() : 'there'
  showLocalNotification(
    'Good morning',
    `${who}, your studio is ready — start with a 2-minute desk reset.`,
    'morning'
  )
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(MORNING_KEY, today)
  }
}
