/** Web stub — native Amplitude and ATT are not available in the browser bundle. */

export function isAnalyticsAvailable(): boolean {
  return false
}

export const initializeAnalytics = async (): Promise<void> => {}

export const logEvent = async (_eventName: string): Promise<void> => {}
