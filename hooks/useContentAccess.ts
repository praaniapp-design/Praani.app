import { useCallback } from 'react'
import { useAppSelector } from './useAppSelector'
import { usePaywall } from '../components/billing/BillingPaywallProvider'
import { ProductCopy } from '../constants/ProductCopy'
import { getBreathePaywallFreeIds, getVisibleTechniques } from '../data/breathingTechniques'
import {
  canAccessBreathingTechnique,
  canAccessCustomYogaSession,
  canAccessEssentialsTrack,
  canAccessGuidedVideo,
  canAccessMeditoTrack,
  canAccessYogaCourse,
} from '../services/billing/contentAccess'

const P = ProductCopy.paywall

function progressLine(usedHint: number, total: number, modality: string): string {
  return P.freeProgress
    .replace('{used}', String(Math.min(usedHint, total)))
    .replace('{total}', String(total))
    .replace('{modality}', modality)
}

export function useContentAccess() {
  const state = useAppSelector((s) => s)
  const { openPaywall } = usePaywall()

  const tryMeditoTrack = useCallback(
    (trackId: string, title?: string): boolean => {
      if (canAccessMeditoTrack(state, trackId)) {
        return true
      }
      openPaywall({
        lockedLabel: title ?? 'Meditate',
        freeProgress: progressLine(0, 1, 'Meditate'),
        exhausted: true,
      })
      return false
    },
    [state, openPaywall]
  )

  const tryEssentialsTrack = useCallback(
    (trackId: string, title?: string): boolean => {
      if (canAccessEssentialsTrack(state, trackId)) {
        return true
      }
      openPaywall({
        lockedLabel: title ?? 'Meditate',
        freeProgress: progressLine(6, 13, 'Meditate'),
      })
      return false
    },
    [state, openPaywall]
  )

  const tryYogaCourse = useCallback(
    (courseId: string, title?: string): boolean => {
      if (canAccessYogaCourse(state, courseId)) {
        return true
      }
      const free = 1
      openPaywall({
        lockedLabel: title ?? 'Yoga',
        freeProgress: progressLine(free, 17, 'Yoga'),
      })
      return false
    },
    [state, openPaywall]
  )

  const tryBreathingTechnique = useCallback(
    (techniqueId: string, title?: string): boolean => {
      if (canAccessBreathingTechnique(state, techniqueId)) {
        return true
      }
      const freeIds = getBreathePaywallFreeIds()
      const total = getVisibleTechniques().length
      const free = freeIds.length
      openPaywall({
        lockedLabel: title ?? 'Breathe',
        freeProgress: progressLine(free, total, 'Breathe'),
        exhausted: free >= total,
      })
      return false
    },
    [state, openPaywall]
  )

  const tryCustomYogaSession = useCallback((): boolean => {
    if (canAccessCustomYogaSession(state)) {
      return true
    }
    openPaywall({ lockedLabel: 'Custom yoga' })
    return false
  }, [state, openPaywall])

  const tryGuidedVideo = useCallback(
    (videoId: string, title?: string): boolean => {
      if (canAccessGuidedVideo(state, videoId)) {
        return true
      }
      openPaywall({ lockedLabel: title ?? 'Video' })
      return false
    },
    [state, openPaywall]
  )

  return {
    canPlayMeditoTrack: (id: string) => canAccessMeditoTrack(state, id),
    canPlayEssentialsTrack: (id: string) => canAccessEssentialsTrack(state, id),
    canStartYogaCourse: (id: string) => canAccessYogaCourse(state, id),
    canStartBreathing: (id: string) => canAccessBreathingTechnique(state, id),
    canUseCustomYoga: () => canAccessCustomYogaSession(state),
    canPlayGuidedVideo: (id: string) => canAccessGuidedVideo(state, id),
    tryMeditoTrack,
    tryEssentialsTrack,
    tryYogaCourse,
    tryBreathingTechnique,
    tryCustomYogaSession,
    tryGuidedVideo,
  }
}
