import { Platform } from 'react-native'
import type { WalkSensorPort } from './WalkSensorPort'
import type { WalkSensorCapabilities } from '../walkTypes'

type PedometerModule = {
  isAvailableAsync: () => Promise<boolean>
  requestPermissionsAsync?: () => Promise<{ status: string }>
  watchStepCount: (cb: (result: { steps: number }) => void) => { remove: () => void }
  getStepCountAsync?: (start: Date, end: Date) => Promise<{ steps: number }>
}

async function loadPedometer(): Promise<PedometerModule | null> {
  if (Platform.OS === 'web') {
    return null
  }
  try {
    // Optional dependency — may be absent until expo-sensors is installed.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-sensors') as { Pedometer?: PedometerModule }
    return mod.Pedometer ?? null
  } catch {
    return null
  }
}

/**
 * Native OS pedometer adapter (Core Motion / Android step counter via expo-sensors).
 * Returns null capabilities when unavailable so fusion falls back to DeviceMotion.
 */
export function createNativePedometerAdapter(): WalkSensorPort {
  let pedometer: PedometerModule | null = null
  let baseline = 0

  return {
    async getCapabilities(): Promise<WalkSensorCapabilities | null> {
      pedometer = await loadPedometer()
      if (!pedometer) {
        return null
      }
      try {
        const available = await pedometer.isAvailableAsync()
        if (!available) {
          return null
        }
        return {
          kind: 'pedometer',
          background: Platform.OS === 'ios' || Platform.OS === 'android',
          label: 'OS pedometer',
        }
      } catch {
        return null
      }
    },

    async requestPermission() {
      pedometer = pedometer ?? (await loadPedometer())
      if (!pedometer) {
        return 'unsupported'
      }
      if (typeof pedometer.requestPermissionsAsync === 'function') {
        try {
          const res = await pedometer.requestPermissionsAsync()
          return res.status === 'granted' ? 'granted' : 'denied'
        } catch {
          return 'denied'
        }
      }
      return 'granted'
    },

    async subscribe({ onTick }) {
      pedometer = pedometer ?? (await loadPedometer())
      if (!pedometer || !onTick) {
        return () => undefined
      }
      baseline = 0
      let primed = false
      const sub = pedometer.watchStepCount((result) => {
        if (!primed) {
          baseline = result.steps
          primed = true
        }
        const sessionSteps = Math.max(0, result.steps - baseline)
        onTick({
          steps: sessionSteps,
          timestampMs: Date.now(),
          source: 'pedometer',
        })
      })
      return () => {
        try {
          sub.remove()
        } catch {
          // ignore
        }
      }
    },
  }
}
