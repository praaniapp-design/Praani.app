import { useCallback, useEffect, useRef, useState } from 'react'
import type { MeditoTrackSearchResult } from '../types/medito'
import {
  fetchMeditoBackgroundSounds,
  fetchMeditoHome,
  fetchMeditoPack,
  fetchMeditoPacks,
  fetchMeditoTrack,
  searchMeditoTracks,
} from '../services/medito/meditoApi'

type AsyncState<T> = {
  data: T | null
  isLoading: boolean
  error: string | null
  reload: () => Promise<void>
}

function useAsyncData<T>(
  loader: () => Promise<T>,
  enabled = true,
  /** When this changes (e.g. packId), clear stale data and refetch. */
  resourceKey = ''
): AsyncState<T> {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)

  const loaderRef = useRef(loader)
  loaderRef.current = loader

  const reload = useCallback(async () => {
    if (!enabled) {
      return
    }
    void resourceKey
    setIsLoading(true)
    setError(null)
    try {
      const result = await loaderRef.current()
      setData(result)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
      setData(null)
    } finally {
      setIsLoading(false)
    }
  }, [enabled, resourceKey])

  useEffect(() => {
    // Drop previous resource immediately so Challenges ≠ Course while loading.
    setData(null)
    reload()
  }, [reload])

  return { data, isLoading, error, reload }
}

export function useMeditoHome(enabled = true) {
  const loader = useCallback(() => fetchMeditoHome(), [])
  return useAsyncData(loader, enabled)
}

export function useMeditoPacks(enabled = true) {
  const loader = useCallback(() => fetchMeditoPacks(), [])
  return useAsyncData(loader, enabled)
}

export function useMeditoPack(packId: string, enabled = true) {
  const loader = useCallback(() => fetchMeditoPack(packId), [packId])
  return useAsyncData(loader, enabled && packId.length > 0, packId)
}

export function useMeditoTrack(trackId: string, enabled = true) {
  const loader = useCallback(() => fetchMeditoTrack(trackId), [trackId])
  return useAsyncData(loader, enabled && trackId.length > 0, trackId)
}

export function useMeditoBackgroundSounds(enabled = true) {
  const loader = useCallback(() => fetchMeditoBackgroundSounds(), [])
  return useAsyncData(loader, enabled)
}

export function useMeditoTrackSearch(query: string, enabled = true) {
  const [data, setData] = useState<MeditoTrackSearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled || query.trim().length < 2) {
      setData([])
      setIsLoading(false)
      return
    }

    let cancelled = false
    const timer = setTimeout(async () => {
      setIsLoading(true)
      setError(null)
      try {
        const results = await searchMeditoTracks(query.trim())
        if (!cancelled) {
          setData(results)
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Search failed')
          setData([])
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }, 400)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, enabled])

  return { data, isLoading, error }
}
