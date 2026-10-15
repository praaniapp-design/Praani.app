import { useEffect } from 'react'
import { Platform } from 'react-native'
import { useEntitlements } from './useEntitlements'
import { useAppSelector } from './useAppSelector'
import { usePwaInstall } from './usePwaInstall'
import {
  scheduleMorningReminder,
  scheduleStreakSaveReminder,
} from '../services/notifications/pwaNotifications'
import { loadReminders, syncAllReminders } from '../services/notifications/reminders'
import { onReminderTap } from '../services/notifications/nativeReminders'
import { rootNavigationRef } from '../navigation/rootNavigationRef'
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
    // Web: timers while open. Native: local notifications, re-planned on each launch.
    void loadReminders().then((list) => syncAllReminders(list))
  }, [])

  useEffect(() => {
    // Native: tapping a reminder opens its reset.
    return onReminderTap((trackId) => {
      const go = () => {
        if (rootNavigationRef.isReady()) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ;(rootNavigationRef as any).navigate('MomentHome', { trackId })
          return true
        }
        return false
      }
      if (!go()) {
        setTimeout(go, 1500)
      }
    })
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
