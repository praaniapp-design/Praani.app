import { useCallback, useEffect, useState } from 'react'
import type { ListenEssentialsCatalog } from '../types/listenEssentials'
import {
  getBundledEssentialsCatalog,
  loadListenEssentialsCatalog,
  invalidateEssentialsCache,
} from '../services/listen/listenEssentialsLoader'

export function useListenEssentials() {
  const [catalog, setCatalog] = useState<ListenEssentialsCatalog>(getBundledEssentialsCatalog())
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    invalidateEssentialsCache()
    try {
      const next = await loadListenEssentialsCatalog()
      setCatalog(next)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load essentials')
      setCatalog(getBundledEssentialsCatalog())
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { catalog, isLoading, error, reload }
}
