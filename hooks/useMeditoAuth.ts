import { useCallback, useEffect, useState } from 'react'
import { ensureAnonymousSession, invalidateMeditoSession } from '../services/medito/meditoAuth'

export function useMeditoAuth() {
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const initialize = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      await ensureAnonymousSession()
      setIsReady(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to connect to Medito')
      setIsReady(false)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const retry = useCallback(async () => {
    await invalidateMeditoSession()
    await initialize()
  }, [initialize])

  useEffect(() => {
    initialize()
  }, [initialize])

  return { isReady, isLoading, error, retry }
}
