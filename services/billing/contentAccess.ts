import { getBreathePaywallFreeIds, getTechniqueById } from '../../data/breathingTechniques'
import { DAILY_FLOW_WORKOUT_VIDEO_IDS } from '../../data/dailyFlowWeek'
import { isPlaylistPreviewVideo } from '../../data/guidedVideos'
import { YOGA_COURSES } from '../../data/yoga-courses'
import { FREE_VOICE_SESSION_IDS, voiceAccessId } from '../../data/yoga/voice/voiceSessions'
import type { RootState } from '../../redux/store'
import { getBundledEssentialsCatalog } from '../listen/listenEssentialsLoader'
import type { ListenEssentialSession } from '../../types/listenEssentials'
import { getBillingExtra, isPaywallEnabled, parseIdList } from './billingConfig'

function freeEssentialsIds(): string[] {
  const raw = parseIdList(getBillingExtra().freeEssentialsTrackIds)
  if (raw.length) {
    return raw
  }
  const catalog = getBundledEssentialsCatalog()
  return catalog.sessions
    .filter((s: ListenEssentialSession) => s.isFree)
    .map((s: ListenEssentialSession) => s.id)
}

function freeMeditoIds(): string[] {
  const raw = parseIdList(getBillingExtra().freeMeditoTrackIds)
  if (raw.length) {
    return raw
  }
  return []
}

function freeYogaIds(): string[] {
  const raw = parseIdList(getBillingExtra().freeYogaCourseIds)
  if (raw.length) {
    return raw
  }
  const first = YOGA_COURSES[0]?.id
  // Voice-guided sessions: Neck Release, Between Meetings and Morning Wake-Up are free.
  return [...(first ? [first] : []), ...FREE_VOICE_SESSION_IDS.map(voiceAccessId)]
}

function freeBreathingIds(): string[] {
  const raw = parseIdList(getBillingExtra().freeBreathingTechniqueIds)
  if (raw.length) {
    return raw
  }
  return getBreathePaywallFreeIds()
}

export function selectIsPro(state: RootState): boolean {
  const { isPro, planExpiresAt } = state.billing
  if (!isPro || planExpiresAt == null) {
    return false
  }
  return planExpiresAt > Date.now()
}

/** Full access — no paywall (billing disabled or Supabase not configured). */
export function isAccessUnrestricted(): boolean {
  return !isPaywallEnabled()
}

export function canAccessMeditoTrack(state: RootState, trackId: string): boolean {
  if (isAccessUnrestricted()) {
    return true
  }
  if (selectIsPro(state)) {
    return true
  }
  return freeMeditoIds().includes(trackId)
}

export function canAccessEssentialsTrack(state: RootState, trackId: string): boolean {
  if (isAccessUnrestricted()) {
    return true
  }
  if (selectIsPro(state)) {
    return true
  }
  return freeEssentialsIds().includes(trackId)
}

export function canAccessYogaCourse(state: RootState, courseId: string): boolean {
  if (isAccessUnrestricted()) {
    return true
  }
  if (selectIsPro(state)) {
    return true
  }
  return freeYogaIds().includes(courseId)
}

export function canAccessBreathingTechnique(state: RootState, techniqueId: string): boolean {
  if (!getTechniqueById(techniqueId)) {
    return false
  }
  if (isAccessUnrestricted()) {
    return true
  }
  if (selectIsPro(state)) {
    return true
  }
  return freeBreathingIds().includes(techniqueId)
}

/** Custom-built yoga flows (session builder) require Pro when billing is on. */
export function canAccessCustomYogaSession(state: RootState): boolean {
  if (isAccessUnrestricted()) {
    return true
  }
  return selectIsPro(state)
}

export function canAccessGuidedVideo(state: RootState, videoId: string): boolean {
  if (isAccessUnrestricted()) {
    return true
  }
  if (selectIsPro(state)) {
    return true
  }
  if (isPlaylistPreviewVideo(videoId)) {
    return true
  }
  // Daily flow weekday videos stay open so the home ritual can be tested without membership.
  return (DAILY_FLOW_WORKOUT_VIDEO_IDS as readonly string[]).includes(videoId)
}
