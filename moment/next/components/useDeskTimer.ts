/**
 * Runs the Desk Body Timer while Praani is open (or installed and running). When a move is due it shows
 * on Home; if the tab is in the background and notifications are allowed, a quiet local notification fires.
 */
import { useEffect, useRef, useState } from 'react'
import { Platform } from 'react-native'
import { showLocalNotification } from '../../../services/notifications/pwaNotifications'
import type { DeskMove } from '../content/desk'
import { isDue, nextDeskMove } from '../logic/desk'
import { loadDesk, loadDeskLog } from '../state/nextStore'

const openedAt = Date.now()

export function useDeskTimer(refreshKey: unknown): DeskMove | null {
  const [due, setDue] = useState<DeskMove | null>(null)
  const notified = useRef<number>(0)
  useEffect(() => {
    let live = true
    const tick = async () => {
      const [prefs, log] = await Promise.all([loadDesk(), loadDeskLog()])
      const n = nextDeskMove(prefs, log, openedAt, Date.now())
      const now = Date.now()
      if (!live) return
      if (isDue(n, now)) {
        setDue(n!.move)
        const hidden =
          Platform.OS === 'web' &&
          typeof document !== 'undefined' &&
          document.visibilityState === 'hidden'
        if (hidden && notified.current !== n!.dueAt) {
          notified.current = n!.dueAt
          showLocalNotification(
            `Desk break: ${n!.move.label}`,
            `${n!.move.line}. Under a minute.`,
            'praani-desk'
          )
        }
      } else setDue(null)
    }
    void tick()
    const t = setInterval(() => void tick(), 60000)
    return () => {
      live = false
      clearInterval(t)
    }
  }, [refreshKey])
  return due
}
