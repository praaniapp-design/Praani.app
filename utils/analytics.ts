import Constants from 'expo-constants'
import * as Amplitude from 'expo-analytics-amplitude'
import { Platform } from 'react-native'
import { requestTrackingPermissionsAsync } from 'expo-tracking-transparency'

function getAmplitudeKey(): string {
  const extra = (Constants.expoConfig?.extra ??
    (Constants as { manifest?: { extra?: Record<string, string> } }).manifest?.extra ??
    {}) as Record<string, string | undefined>
  return extra.amplitudeApiKey?.trim() ?? ''
}

let analyticsReady = false
let analyticsUnavailable = false

async function hasTrackingPermission(): Promise<boolean> {
  if (Platform.OS !== 'ios') {
    return true
  }
  const { status } = await requestTrackingPermissionsAsync()
  return status === 'granted'
}

/** Returns false when Amplitude native module is missing (e.g. Expo Go on Android). */
export function isAnalyticsAvailable(): boolean {
  return analyticsReady && !analyticsUnavailable
}

export const initializeAnalytics = async (): Promise<void> => {
  if (analyticsUnavailable) {
    return
  }

  const apiKey = getAmplitudeKey()
  if (!apiKey) {
    analyticsUnavailable = true
    return
  }

  try {
    if (!(await hasTrackingPermission())) {
      return
    }

    await Amplitude.initializeAsync(apiKey)
    analyticsReady = true
  } catch {
    analyticsReady = false
    analyticsUnavailable = true
    if (__DEV__) {
      console.warn(
        '[analytics] Amplitude native module unavailable — analytics disabled for this session.'
      )
    }
  }
}

export const logEvent = async (eventName: string): Promise<void> => {
  if (analyticsUnavailable || !analyticsReady) {
    return
  }

  try {
    if (!(await hasTrackingPermission())) {
      return
    }

    await Amplitude.logEventAsync(eventName)
  } catch {
    analyticsReady = false
    analyticsUnavailable = true
  }
}
