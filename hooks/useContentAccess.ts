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
import { openMembershipScreen, openOtpVerifyScreen } from '../services/billing/membershipNav'

/**
 * Deny access when user is NOT a Pro member.
 *
 * Two-phase gate (per plan):
 *   Phase 1 — If phone is NOT verified:
 *     → Open OtpVerifyScreen with reason='payment-gate'
 *       On success, OtpVerify navigates to KitJoin.
 *   Phase 2 — Phone verified but not Pro:
 *     → Open Membership (KitJoin join mode) directly.
 */
function denyToMembership(isPhoneVerified: boolean): false {
  if (!isPhoneVerified) {
    // Must verify phone before proceeding to payment
    const opened = openOtpVerifyScreen({ reason: 'payment-gate' })
    if (!opened) {
      // Fallback: open membership directly (e.g. nav not yet registered)
      openMembershipScreen()
    }
  } else {
    openMembershipScreen()
  }
  return false
}

export function useContentAccess() {
  const state = useAppSelector((s) => s)
  const isPhoneVerified = useAppSelector(
    (s) => (s.billing as any)?.isPhoneVerified ?? false
  ) as boolean

  const deny = useCallback((): false => denyToMembership(isPhoneVerified), [isPhoneVerified])

  const tryMeditoTrack = useCallback(
    (trackId: string, _title?: string): boolean => {
      if (canAccessMeditoTrack(state, trackId)) {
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
