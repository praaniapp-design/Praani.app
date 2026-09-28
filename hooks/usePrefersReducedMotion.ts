import { useEffect, useState } from 'react'
import { AccessibilityInfo, Platform } from 'react-native'

/** True when the person has asked the system to reduce motion. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    let mounted = true
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) {
        setReduced(value)
      }
    })
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced)

    type MotionQuery = {
      matches: boolean
      addEventListener: (type: 'change', listener: (event: { matches: boolean }) => void) => void
      removeEventListener: (type: 'change', listener: (event: { matches: boolean }) => void) => void
    }
    let media: MotionQuery | null = null
    const onMedia = (event: { matches: boolean }) => setReduced(event.matches)
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia) {
      media = window.matchMedia('(prefers-reduced-motion: reduce)') as MotionQuery
      if (media.matches) {
        setReduced(true)
      }
      media.addEventListener('change', onMedia)
    }

    return () => {
      mounted = false
      sub.remove()
      media?.removeEventListener('change', onMedia)
    }
  }, [])

  return reduced
}
