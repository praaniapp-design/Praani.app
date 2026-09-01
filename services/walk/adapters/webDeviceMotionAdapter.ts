import { Platform } from 'react-native'
import type { WalkSensorPort } from './WalkSensorPort'
import { subscribeWalkMotion } from '../walkSensors'
import type { WalkSensorCapabilities } from '../walkTypes'

/**
 * Web DeviceMotion adapter — wraps existing subscribeWalkMotion.
 */
export function createWebDeviceMotionAdapter(): WalkSensorPort {
  return {
    getCapabilities(): WalkSensorCapabilities {
      return {
        kind: 'motion',
        background: false,
        label: 'Device motion',
      }
    },
    requestPermission: async () => {
      if (Platform.OS !== 'web') {
        return 'unsupported'
      }
      const { requestWalkMotionPermission } = await import('../walkPermission')
      return requestWalkMotionPermission()
    },
    subscribe({ onSample }) {
      if (!onSample) {
        return () => undefined
      }
      return subscribeWalkMotion(onSample)
    },
  }
}
