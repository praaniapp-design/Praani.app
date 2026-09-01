import { useCallback, useEffect, useState } from 'react'
import type { MeditoFavoriteItem } from '../types/medito'
import {
  getMeditoFavorites,
  isMeditoFavorite,
  toggleMeditoFavorite,
} from '../services/medito/meditoFavorites'

export function useMeditoFavorites(enabled = true) {
  const [favorites, setFavorites] = useState<MeditoFavoriteItem[]>([])
  const [isLoading, setIsLoading] = useState(enabled)
  const [version, setVersion] = useState(0)

  const reload = useCallback(async () => {
    if (!enabled) {
      return
    }
    setIsLoading(true)
    try {
      setFavorites(await getMeditoFavorites())
    } finally {
      setIsLoading(false)
    }
  }, [enabled])

  useEffect(() => {
    reload()
  }, [reload, version])

  const isFavorite = useCallback((id: string) => favorites.some((f) => f.id === id), [favorites])

  const toggle = useCallback(
    async (item: Omit<MeditoFavoriteItem, 'timestamp'> & { timestamp?: number }) => {
      await toggleMeditoFavorite(item)
      setVersion((v) => v + 1)
    },
    []
  )

  const checkIsFavorite = useCallback(async (id: string) => isMeditoFavorite(id), [])

  return {
    favorites,
    isLoading,
    reload,
    isFavorite,
    toggle,
    checkIsFavorite,
    bump: () => setVersion((v) => v + 1),
  }
}
