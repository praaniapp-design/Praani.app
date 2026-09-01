import { useCallback, useEffect, useState } from 'react'
import type { MeditoHome, MeditoPack } from '../types/medito'
import { useMeditoAuth } from './useMeditoAuth'
import { fetchMeditoHome, fetchMeditoPacks } from '../services/medito/meditoApi'

/** Lazy-load Medito extended library — only when `enabled` is true. */
export function useExtendedMeditoLibrary(enabled: boolean) {
  const {
    isReady,
    isLoading: authLoading,
    error: authError,
    retry: retryAuth,
    initialize,
  } = useMeditoAuth(false)

  useEffect(() => {
    if (enabled) {
      initialize()
    }
  }, [enabled, initialize])
  const [home, setHome] = useState<MeditoHome | null>(null)
  const [packs, setPacks] = useState<MeditoPack[] | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!enabled || !isReady) {
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      const [homeData, packsData] = await Promise.all([fetchMeditoHome(), fetchMeditoPacks()])
      setHome(homeData)
      setPacks(packsData)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Extended library unavailable')
      setHome(null)
      setPacks(null)
    } finally {
      setIsLoading(false)
    }
  }, [enabled, isReady])

  useEffect(() => {
    if (!enabled) {
      setHome(null)
      setPacks(null)
      setError(null)
      return
    }
    if (isReady) {
      load()
    }
  }, [enabled, isReady, load])

  const retry = useCallback(async () => {
    if (authError) {
      await retryAuth()
    }
    await load()
  }, [authError, retryAuth, load])

  const combinedError = enabled ? authError ?? error : null
  const combinedLoading = enabled && (authLoading || (isReady && isLoading && !packs))

  return {
    home,
    packs,
    isReady: enabled && isReady,
    isLoading: combinedLoading,
    error: combinedError,
    retry,
    reload: load,
  }
}
