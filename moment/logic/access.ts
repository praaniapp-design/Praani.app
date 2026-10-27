/**
 * Free vs paid split for Moment resets and programs (docs/CONTENT-AUDIT-2026-10-15.md §6). Pure: no I/O.
 *
 * FREE for everyone, always:
 *  - the time-slot heroes (slot A and slot B of every time block, plus the weekly Monday Dread hero),
 *  - "Just Need a Reset" (the quick fallback),
 *  - the one reset "What's on your mind?" picks for you (its primary result),
 *  - Day 1 and Day 2 of the Work Stress Reset (so the arc is felt).
 * PAID (membership): every other reset (Explore library, picker alternatives) and every other program day.
 *
 * Entitlement unknown (paywall off, or the plan has not been fetched this session) → open. We never lock a
 * member out because of a slow or failed sync, and the first run is never gated.
 */
import { RESETS, QUICK_RESET_ID, type ResetTrack } from '../content/resets'
import { FIRST_PROGRAM_ID } from '../content/programs'

/** Program days that stay free per program id. Everything else in a program is paid. */
export const FREE_PROGRAM_DAYS: Record<string, number> = { [FIRST_PROGRAM_ID]: 2 }

export interface Entitlement {
  paywallOn: boolean
  isPro: boolean
  /** Plan fetched this session. False while syncing or after a failed sync. */
  known: boolean
}

export const OPEN_ENTITLEMENT: Entitlement = { paywallOn: false, isPro: false, known: false }

/** True when gates should be open: paywall off, member, or plan not known yet. */
export function entitlementOpen(e: Entitlement): boolean {
  return !e.paywallOn || e.isPro || !e.known
}

/** Ids of the free resets, derived from the catalogue flags (is_hero, hero_b, window) + the quick reset. */
export function freeResetIds(tracks: ResetTrack[] = RESETS): Set<string> {
  const ids = new Set<string>()
  for (const t of tracks) {
    if (t.is_hero || t.hero_b || t.window) {
      ids.add(t.id)
    }
  }
  ids.add(QUICK_RESET_ID)
  return ids
}

export function isFreeReset(id: string, tracks: ResetTrack[] = RESETS): boolean {
  return freeResetIds(tracks).has(id)
}

/** Can this entitlement play this reset from the library? `picked` = it is the picker's primary result. */
export function canPlayReset(
  id: string,
  e: Entitlement,
  opts: { picked?: boolean; tracks?: ResetTrack[] } = {}
): boolean {
  return entitlementOpen(e) || !!opts.picked || isFreeReset(id, opts.tracks)
}

export function freeDaysFor(programId: string): number {
  return FREE_PROGRAM_DAYS[programId] ?? 0
}

export function canPlayProgramDay(programId: string, dayN: number, e: Entitlement): boolean {
  return entitlementOpen(e) || dayN <= freeDaysFor(programId)
}

/** One line for a locked reset row. */
export const RESET_LOCK_LINE = 'Included with membership'
export const PROGRAM_LOCK_LINE = 'Included with membership'
export function programLockLine(programId: string): string {
  return freeDaysFor(programId) > 0
    ? `Days 1–${freeDaysFor(programId)} free · rest with membership`
    : 'Included with membership'
}
