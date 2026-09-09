import { useCallback } from 'react'
import { useAppSelector } from './useAppSelector'
import {
  canAccessBreathingTechnique,
  canAccessCustomYogaSession,
  canAccessEssentialsTrack,
  canAccessGuidedVideo,
  canAccessMeditoTrack,
  canAccessYogaCourse,
} from '../services/billing/contentAccess'
import { openMembershipScreen } from '../services/billing/membershipNav'

/** Deny access → open Membership (KitJoin). No paywall sheet / throttle. */
function denyToMembership(): false {
  openMembershipScreen()
  return false
}

export function useContentAccess() {
  const state = useAppSelector((s) => s)

  const tryMeditoTrack = useCallback(
    (trackId: string, _title?: string): boolean => {
      if (canAccessMeditoTrack(state, trackId)) {
        return true
      }
      return denyToMembership()
    },
    [state]
  )

  const tryEssentialsTrack = useCallback(
    (trackId: string, _title?: string): boolean => {
      if (canAccessEssentialsTrack(state, trackId)) {
        return true
      }
      return denyToMembership()
    },
    [state]
  )

  const tryYogaCourse = useCallback(
    (courseId: string, _title?: string): boolean => {
      if (canAccessYogaCourse(state, courseId)) {
        return true
      }
      return denyToMembership()
    },
    [state]
  )

  const tryBreathingTechnique = useCallback(
    (techniqueId: string, _title?: string): boolean => {
      if (canAccessBreathingTechnique(state, techniqueId)) {
        return true
      }
      return denyToMembership()
    },
    [state]
  )

  const tryCustomYogaSession = useCallback((): boolean => {
    if (canAccessCustomYogaSession(state)) {
      return true
    }
    return denyToMembership()
  }, [state])

  const tryGuidedVideo = useCallback(
    (videoId: string, _title?: string): boolean => {
      if (canAccessGuidedVideo(state, videoId)) {
        return true
      }
      return denyToMembership()
    },
    [state]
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
