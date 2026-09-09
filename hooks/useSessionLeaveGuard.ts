import { useEffect, useRef } from 'react'
import { useNavigation } from '@react-navigation/native'

/**
 * Stop timers / audio / sensors before this screen is removed
 * (back button, close, daily-flow replace, deep-link leave).
 */
export function useSessionLeaveGuard(stopSession: () => void | Promise<void>): void {
  const navigation = useNavigation()
  const stopRef = useRef(stopSession)
  stopRef.current = stopSession
  const allowingRef = useRef(false)

  useEffect(() => {
    const unsub = navigation.addListener('beforeRemove', (e) => {
      if (allowingRef.current) {
        return
      }
      e.preventDefault()
      allowingRef.current = true
      Promise.resolve()
        .then(() => stopRef.current())
        .catch(() => {
          /* still leave — never trap the user */
        })
        .finally(() => {
          navigation.dispatch(e.data.action)
        })
    })
    return unsub
  }, [navigation])
}
