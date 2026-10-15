import { useEffect } from 'react'
import { Platform } from 'react-native'
import { useEntitlements } from './useEntitlements'
import { useAppSelector } from './useAppSelector'
import { usePwaInstall } from './usePwaInstall'
import {
  scheduleMorningReminder,
  scheduleStreakSaveReminder,
} from '../services/notifications/pwaNotifications'
import { loadReminders, scheduleReminderTimers } from '../services/notifications/reminders'
import { WORKDAY_MOMENTS } from '../moment/content/moments'
import { ensurePushAfterInstall } from '../services/notifications/webPush'

function permissionGranted(): boolean {
  return (
    Platform.OS === 'web' &&
    typeof Notification !== 'undefined' &&
    Notification.permission === 'granted'
  )
}

/**
 * Must run under PwaInstallProvider.
 * Web push only after install — no silent permission ask after 3 yoga sessions.
 */
export function useNotificationBootstrap(): void {
  const { displayName } = useEntitlements()
  const streak = useAppSelector((s) => s.yoga?.currentStreak ?? 0)
  const { isInstalled } = usePwaInstall()

  useEffect(() => {
    if (!isInstalled) {
      return
    }
    void ensurePushAfterInstall(true)
  }, [isInstalled])

  useEffect(() => {
    void loadReminders().then((list) =>
      scheduleReminderTimers(
        list,
        (id) => WORKDAY_MOMENTS.find((m) => m.id === id)?.label ?? 'Reminder'
      )
    )
  }, [])

  useEffect(() => {
    if (!permissionGranted()) {
      return
    }
    scheduleMorningReminder(displayName)
  }, [displayName])

  useEffect(() => {
    if (!permissionGranted()) {
      return
    }
    scheduleStreakSaveReminder(streak)
  }, [streak])
}
