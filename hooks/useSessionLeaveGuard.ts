import { useEffect, useRef } from 'react'
import { useNavigation } from '@react-navigation/native'

/**
 * Stop timers / audio / sensors when this screen is leaving
 * (back, close, daily-flow replace, deep-link leave).
 *
 * Do not preventDefault + re-dispatch — that races React Navigation replace,
 * drops the user on Home, and can leave audio running under the tabs.
 */
export function useSessionLeaveGuard(stopSession: () => void | Promise<void>): void {
  const navigation = useNavigation()
  const stopRef = useRef(stopSession)
  stopRef.current = stopSession
  const stoppedRef = useRef(false)

  useEffect(() => {
    stoppedRef.current = false
    const runStop = () => {
      if (stoppedRef.current) {
        return
      }
      stoppedRef.current = true
      try {
        void Promise.resolve(stopRef.current()).catch(() => {
          /* still leave */
        })
      } catch {
        /* still leave */
      }
    }

    const unsub = navigation.addListener('beforeRemove', runStop)
    return () => {
      unsub()
      runStop()
    }
  }, [navigation])
}
