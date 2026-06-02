import { useCallback } from 'react'
import { useAppSelector } from './useAppSelector'
import { usePaywall } from '../components/billing/BillingPaywallProvider'
import {
  canAccessBreathingTechnique,
  canAccessCustomYogaSession,
  canAccessEssentialsTrack,
  canAccessMeditoTrack,
  canAccessYogaCourse,
} from '../services/billing/contentAccess'

export function useContentAccess() {
  const state = useAppSelector((s) => s)
  const { openPaywall } = usePaywall()

  const tryMeditoTrack = useCallback(
    (trackId: string): boolean => {
      if (canAccessMeditoTrack(state, trackId)) return true
      openPaywall()
      return false
    },
    [state, openPaywall]
  )

  const tryEssentialsTrack = useCallback(
    (trackId: string): boolean => {
      if (canAccessEssentialsTrack(state, trackId)) return true
      openPaywall()
      return false
    },
    [state, openPaywall]
  )

  const tryYogaCourse = useCallback(
    (courseId: string): boolean => {
      if (canAccessYogaCourse(state, courseId)) return true
      openPaywall()
      return false
    },
    [state, openPaywall]
  )

  const tryBreathingTechnique = useCallback(
    (techniqueId: string): boolean => {
      if (canAccessBreathingTechnique(state, techniqueId)) return true
      openPaywall()
      return false
    },
    [state, openPaywall]
  )

  const tryCustomYogaSession = useCallback((): boolean => {
    if (canAccessCustomYogaSession(state)) return true
    openPaywall()
    return false
  }, [state, openPaywall])

  return {
    canPlayMeditoTrack: (id: string) => canAccessMeditoTrack(state, id),
    canPlayEssentialsTrack: (id: string) => canAccessEssentialsTrack(state, id),
    canStartYogaCourse: (id: string) => canAccessYogaCourse(state, id),
    canStartBreathing: (id: string) => canAccessBreathingTechnique(state, id),
    canUseCustomYoga: () => canAccessCustomYogaSession(state),
    tryMeditoTrack,
    tryEssentialsTrack,
    tryYogaCourse,
    tryBreathingTechnique,
    tryCustomYogaSession,
  }
}
