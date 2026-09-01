import { useCallback, useEffect, useState } from 'react'
import type { BreatheFavoriteItem } from '../services/breathe/breatheFavorites'
import { getBreatheFavorites, toggleBreatheFavorite } from '../services/breathe/breatheFavorites'

export function useBreatheFavorites(enabled = true) {
  const [favorites, setFavorites] = useState<BreatheFavoriteItem[]>([])
  const [isLoading, setIsLoading] = useState(enabled)
  const [version, setVersion] = useState(0)

  const reload = useCallback(async () => {
    if (!enabled) {
      return
    }
    setIsLoading(true)
    try {
      setFavorites(await getBreatheFavorites())
    } finally {
      setIsLoading(false)
    }
  }, [enabled])

  useEffect(() => {
    reload()
  }, [reload, version])

  const isFavorite = useCallback((id: string) => favorites.some((f) => f.id === id), [favorites])

  const toggle = useCallback(
    async (item: Omit<BreatheFavoriteItem, 'timestamp'> & { timestamp?: number }) => {
      await toggleBreatheFavorite(item)
      setVersion((v) => v + 1)
    },
    []
  )

  return { favorites, isLoading, reload, isFavorite, toggle }
}
