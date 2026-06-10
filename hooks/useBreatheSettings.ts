import { useCallback, useEffect, useState } from 'react'
import type { GuidedBreathingMode } from '../data/breatheAudioAssets'
import type { BreatheSettings } from '../services/breathe/breatheSettings'
import {
  BREATHE_SETTINGS_DEFAULTS,
  getBreatheSettings,
  saveBreatheSettings,
} from '../services/breathe/breatheSettings'

export function useBreatheSettings() {
  const [settings, setSettings] = useState<BreatheSettings>(BREATHE_SETTINGS_DEFAULTS)
  const [isLoading, setIsLoading] = useState(true)

  const reload = useCallback(async () => {
    setIsLoading(true)
    try {
      setSettings(await getBreatheSettings())
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  const update = useCallback(async (patch: Partial<BreatheSettings>) => {
    const next = await saveBreatheSettings(patch)
    setSettings(next)
    return next
  }, [])

  const setGuidedMode = useCallback(
    (guidedBreathingMode: GuidedBreathingMode) => update({ guidedBreathingMode }),
    [update]
  )

  const setVibrationEnabled = useCallback(
    (vibrationEnabled: boolean) => update({ vibrationEnabled }),
    [update]
  )

  const setShowSessionCountdown = useCallback(
    (showSessionCountdown: boolean) => update({ showSessionCountdown }),
    [update]
  )

  return {
    settings,
    isLoading,
    reload,
    update,
    setGuidedMode,
    setVibrationEnabled,
    setShowSessionCountdown,
  }
}
