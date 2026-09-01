import { Platform } from 'react-native'
import type { WalkPermissionStatus, WalkSensorCapabilities } from './walkTypes'
import { createNativePedometerAdapter } from './adapters/nativePedometerAdapter'
import { createWebDeviceMotionAdapter } from './adapters/webDeviceMotionAdapter'
import type { WalkSensorPort } from './adapters/WalkSensorPort'

type DeviceMotionPermissionRequest = () => Promise<'granted' | 'denied'>

function getDeviceMotionPermissionRequest(): DeviceMotionPermissionRequest | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return null
  }
  const DM = (
    window as unknown as {
      DeviceMotionEvent?: { requestPermission?: DeviceMotionPermissionRequest }
    }
  ).DeviceMotionEvent
  return typeof DM?.requestPermission === 'function' ? DM.requestPermission.bind(DM) : null
}

/** True when browser DeviceMotion is available (phone browsers / PWA). */
export function isWalkMotionSupported(): boolean {
  if (Platform.OS !== 'web') {
    return false
  }
  if (typeof window === 'undefined') {
    return false
  }
  const hasDM = typeof (window as { DeviceMotionEvent?: unknown }).DeviceMotionEvent !== 'undefined'
  if (!hasDM) {
    return false
  }
  const coarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
  const narrow =
    typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 900px)').matches
  const touch = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0
  return coarse || narrow || touch
}

/** True when any walk sensing path is available (web motion or native pedometer). */
export async function isWalkSensingSupported(): Promise<boolean> {
  if (isWalkMotionSupported()) {
    return true
  }
  if (Platform.OS === 'web') {
    return false
  }
  const native = createNativePedometerAdapter()
  const caps = await native.getCapabilities()
  return caps != null
}

/**
 * Resolve preferred sensor port: native pedometer when available, else web motion.
 */
export async function resolveWalkSensorPort(): Promise<{
  port: WalkSensorPort
  capabilities: WalkSensorCapabilities
} | null> {
  if (Platform.OS !== 'web') {
    const native = createNativePedometerAdapter()
    const caps = await native.getCapabilities()
    if (caps) {
      return { port: native, capabilities: caps }
    }
  }

  if (isWalkMotionSupported()) {
    const web = createWebDeviceMotionAdapter()
    return { port: web, capabilities: web.getCapabilities() as WalkSensorCapabilities }
  }

  return null
}

/**
 * Request motion / pedometer permission. Must be called from a user gesture on iOS web.
 */
export async function requestWalkMotionPermission(): Promise<WalkPermissionStatus> {
  const resolved = await resolveWalkSensorPort()
  if (!resolved) {
    return 'unsupported'
  }

  // Only delegate permission requests to native pedometer adapters.
  // For web motion we handle DeviceMotion permission directly below to avoid recursion.
  if (resolved.capabilities.kind === 'pedometer' && resolved.port.requestPermission) {
    return resolved.port.requestPermission()
  }

  if (resolved.capabilities.kind === 'motion') {
    const request = getDeviceMotionPermissionRequest()
    if (request) {
      try {
        const result = await request()
        return result === 'granted' ? 'granted' : 'denied'
      } catch {
        return 'denied'
      }
    }
    return 'granted'
  }

  return 'granted'
}
