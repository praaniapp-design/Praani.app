import { Platform } from 'react-native'
import type { WalkPermissionStatus } from './walkTypes'

type DeviceMotionPermissionRequest = () => Promise<'granted' | 'denied'>

function getDeviceMotionPermissionRequest(): DeviceMotionPermissionRequest | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null
  const DM = (window as unknown as { DeviceMotionEvent?: { requestPermission?: DeviceMotionPermissionRequest } })
    .DeviceMotionEvent
  return typeof DM?.requestPermission === 'function' ? DM.requestPermission.bind(DM) : null
}

/** True when browser DeviceMotion is available (phone browsers / PWA). */
export function isWalkMotionSupported(): boolean {
  // V1: session walk uses web DeviceMotion only. Native Health APIs come later.
  if (Platform.OS !== 'web') return false
  if (typeof window === 'undefined') return false
  const hasDM = typeof (window as { DeviceMotionEvent?: unknown }).DeviceMotionEvent !== 'undefined'
  if (!hasDM) return false
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
  const narrow = typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 900px)').matches
  const touch = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0
  return coarse || narrow || touch
}

/**
 * Request motion permission. Must be called from a user gesture (Start press).
 * iOS Safari requires DeviceMotionEvent.requestPermission(); other browsers grant via listening.
 */
export async function requestWalkMotionPermission(): Promise<WalkPermissionStatus> {
  if (!isWalkMotionSupported()) return 'unsupported'

  const request = getDeviceMotionPermissionRequest()
  if (request) {
    try {
      const result = await request()
      return result === 'granted' ? 'granted' : 'denied'
    } catch {
      return 'denied'
    }
  }

  // Chrome / Android: listening is enough; treat as granted if API exists.
  return 'granted'
}
