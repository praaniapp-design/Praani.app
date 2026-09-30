import { useCallback, useEffect, useState } from 'react'
import type { MeditoHome, MeditoPack } from '../types/medito'
import { useMeditoAuth } from './useMeditoAuth'
import { fetchMeditoHome, fetchMeditoPacks } from '../services/medito/meditoApi'
import {
  buildLocalExtendedHome,
  buildLocalExtendedPacks,
} from '../services/listen/localExtendedLibrary'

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
  const [usingLocalFallback, setUsingLocalFallback] = useState(false)

  const applyLocalFallback = useCallback(() => {
    setHome(buildLocalExtendedHome())
    setPacks(buildLocalExtendedPacks())
    setUsingLocalFallback(true)
    setError(null)
  }, [])

  const load = useCallback(async () => {
    if (!enabled) {
      return
    }
    // Auth never becomes ready (Medito unreachable) → local desk fallback.
    if (!isReady) {
      if (!authLoading && authError) {
        applyLocalFallback()
      }
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      const [homeData, packsData] = await Promise.all([fetchMeditoHome(), fetchMeditoPacks()])
      setHome(homeData)
      setPacks(packsData)
      setUsingLocalFallback(false)
    } catch (e) {
      // Keep hub useful — desk essentials carousel instead of "unavailable".
      applyLocalFallback()
      if (typeof __DEV__ !== 'undefined' && __DEV__) {
        console.warn(
          '[listen] extended library fallback',
          e instanceof Error ? e.message : e
        )
      }
    } finally {
      setIsLoading(false)
    }
  }, [enabled, isReady, authLoading, authError, applyLocalFallback])

  useEffect(() => {
    if (!enabled) {
      setHome(null)
      setPacks(null)
      setError(null)
      setUsingLocalFallback(false)
      return
    }
    if (isReady) {
      void load()
      return
    }
    // Auth failed or stuck — still show local shelf after auth settles.
    if (!authLoading && authError) {
      applyLocalFallback()
    }
  }, [enabled, isReady, authLoading, authError, load, applyLocalFallback])

  // Safety: if auth never resolves within a short window, fall back locally.
  useEffect(() => {
    if (!enabled || isReady || usingLocalFallback || home) {
      return
    }
    const t = setTimeout(() => {
      if (!isReady) {
        applyLocalFallback()
      }
    }, 2500)
    return () => clearTimeout(t)
  }, [enabled, isReady, usingLocalFallback, home, applyLocalFallback])

  const retry = useCallback(async () => {
    if (authError) {
      await retryAuth()
    }
    await load()
  }, [authError, retryAuth, load])

  // Never surface a hard error when local fallback is available.
  const combinedError = enabled && !home ? authError ?? error : null
  const combinedLoading =
    enabled && !home && (authLoading || (isReady && isLoading && !packs))

  return {
    home,
    packs,
    isReady: enabled && (isReady || usingLocalFallback),
    isLoading: combinedLoading,
    error: combinedError,
    usingLocalFallback,
    retry,
    reload: load,
  }
}
