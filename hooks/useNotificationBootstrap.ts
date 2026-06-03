import { useEffect } from 'react'
import { useEntitlements } from './useEntitlements'
import { useAppSelector } from './useAppSelector'
import {
  requestNotificationPermission,
  scheduleMorningReminder,
  scheduleStreakSaveReminder,
} from '../services/notifications/pwaNotifications'

/** Web PWA: gentle local notifications for streak + morning (after permission). */
export function useNotificationBootstrap(): void {
  const { displayName } = useEntitlements()
  const streak = useAppSelector((s) => s.yoga?.currentStreak ?? 0)
  const sessionCount = useAppSelector((s) => s.yoga?.completedSessions?.length ?? 0)

  useEffect(() => {
    if (sessionCount < 3) return
    void requestNotificationPermission()
  }, [sessionCount])

  useEffect(() => {
    scheduleMorningReminder(displayName)
  }, [displayName])

  useEffect(() => {
    scheduleStreakSaveReminder(streak)
  }, [streak])
}
