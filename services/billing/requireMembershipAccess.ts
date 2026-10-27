import { store } from '../../redux/store'
import {
  canAccessBreathingTechnique,
  canAccessEssentialsTrack,
  canAccessGuidedVideo,
  canAccessListenTrack,
  canAccessYogaCourse,
} from './contentAccess'
import { openMembershipScreen } from './membershipNav'

/** Returns true if allowed; otherwise opens Membership and returns false. */
export function requireYogaCourse(courseId: string): boolean {
  if (canAccessYogaCourse(store.getState(), courseId)) {
    return true
  }
  openMembershipScreen()
  return false
}

export function requireBreathingTechnique(techniqueId: string): boolean {
  if (canAccessBreathingTechnique(store.getState(), techniqueId)) {
    return true
  }
  openMembershipScreen()
  return false
}

export function requireEssentialsTrack(trackId: string): boolean {
  if (canAccessEssentialsTrack(store.getState(), trackId)) {
    return true
  }
  openMembershipScreen()
  return false
}

export function requireListenTrack(trackId: string): boolean {
  if (canAccessListenTrack(store.getState(), trackId)) {
    return true
  }
  openMembershipScreen()
  return false
}

export function requireGuidedVideo(videoId: string): boolean {
  if (canAccessGuidedVideo(store.getState(), videoId)) {
    return true
  }
  openMembershipScreen()
  return false
}
