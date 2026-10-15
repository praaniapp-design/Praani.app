import { useCallback } from 'react'
import { useAppSelector } from './useAppSelector'
import {
  canAccessBreathingTechnique,
  canAccessCustomYogaSession,
  canAccessEssentialsTrack,
  canAccessGuidedVideo,
  canAccessListenTrack,
  canAccessYogaCourse,
} from '../services/billing/contentAccess'
import { openMembershipScreen } from '../services/billing/membershipNav'

/**
 * Deny access when user is NOT a Pro member.
 * Opens the plans screen. Mobile verification stays in checkout, before payment.
 */
function denyToMembership(): false {
  openMembershipScreen()
  return false
}

export function useContentAccess() {
  const state = useAppSelector((s) => s)

  const deny = useCallback((): false => denyToMembership(), [])

  const tryListenTrack = useCallback(
    (trackId: string, _title?: string): boolean => {
      if (canAccessListenTrack(state, trackId)) {
        return true
      }
      return deny()
    },
    [state, deny]
  )

  const tryEssentialsTrack = useCallback(
    (trackId: string, _title?: string): boolean => {
      if (canAccessEssentialsTrack(state, trackId)) {
        return true
      }
      return deny()
    },
    [state, deny]
  )

  const tryYogaCourse = useCallback(
    (courseId: string, _title?: string): boolean => {
      if (canAccessYogaCourse(state, courseId)) {
        return true
      }
      return deny()
    },
    [state, deny]
  )

  const tryBreathingTechnique = useCallback(
    (techniqueId: string, _title?: string): boolean => {
      if (canAccessBreathingTechnique(state, techniqueId)) {
        return true
      }
      return deny()
    },
    [state, deny]
  )

  const tryCustomYogaSession = useCallback((): boolean => {
    if (canAccessCustomYogaSession(state)) {
      return true
    }
    return deny()
  }, [state, deny])

  const tryGuidedVideo = useCallback(
    (videoId: string, _title?: string): boolean => {
      if (canAccessGuidedVideo(state, videoId)) {
        return true
      }
      return deny()
    },
    [state, deny]
  )

  return {
    canPlayListenTrack: (id: string) => canAccessListenTrack(state, id),
    canPlayEssentialsTrack: (id: string) => canAccessEssentialsTrack(state, id),
    canStartYogaCourse: (id: string) => canAccessYogaCourse(state, id),
    canStartBreathing: (id: string) => canAccessBreathingTechnique(state, id),
    canUseCustomYoga: () => canAccessCustomYogaSession(state),
    canPlayGuidedVideo: (id: string) => canAccessGuidedVideo(state, id),
    tryListenTrack,
    tryEssentialsTrack,
    tryYogaCourse,
    tryBreathingTechnique,
    tryCustomYogaSession,
    tryGuidedVideo,
  }
}
