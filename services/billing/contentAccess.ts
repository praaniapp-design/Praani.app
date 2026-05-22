import { YOGA_COURSES } from '../../data/yoga-courses'
import type { RootState } from '../../redux/store'
import { getBillingExtra, isBillingConfigured, parseIdList } from './billingConfig'

function freeMeditoIds(): string[] {
  const raw = parseIdList(getBillingExtra().freeMeditoTrackIds)
  if (raw.length) return raw
  return []
}

function freeYogaIds(): string[] {
  const raw = parseIdList(getBillingExtra().freeYogaCourseIds)
  if (raw.length) return raw
  const first = YOGA_COURSES[0]?.id
  return first ? [first] : []
}

function freeBreathingIds(): string[] {
  const raw = parseIdList(getBillingExtra().freeBreathingTechniqueIds)
  if (raw.length) return raw
  return ['box']
}

export function selectIsPro(state: RootState): boolean {
  const { isPro, planExpiresAt } = state.billing
  if (!isPro) return false
  if (planExpiresAt == null) return true
  return planExpiresAt > Date.now()
}

/** When billing is not configured, everything stays unlocked (dev / OSS builds). */
export function isAccessUnrestricted(): boolean {
  return !isBillingConfigured()
}

export function canAccessMeditoTrack(state: RootState, trackId: string): boolean {
  if (isAccessUnrestricted()) return true
  if (selectIsPro(state)) return true
  return freeMeditoIds().includes(trackId)
}

export function canAccessYogaCourse(state: RootState, courseId: string): boolean {
  if (isAccessUnrestricted()) return true
  if (selectIsPro(state)) return true
  return freeYogaIds().includes(courseId)
}

export function canAccessBreathingTechnique(state: RootState, techniqueId: string): boolean {
  if (isAccessUnrestricted()) return true
  if (selectIsPro(state)) return true
  return freeBreathingIds().includes(techniqueId)
}

/** Custom-built yoga flows (session builder) require Pro when billing is on. */
export function canAccessCustomYogaSession(state: RootState): boolean {
  if (isAccessUnrestricted()) return true
  return selectIsPro(state)
}
