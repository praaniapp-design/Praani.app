/**
 * Packs: ordered groups of resets for one work situation (appraisal week, deadline crunch, desk breaks...).
 * A pack is a view over resets, not new audio. It appears in Explore only when every `core` reset has
 * shipped (status=live in docs/track-intake-template.csv, i.e. audio exists and passed QA), so the
 * not-yet-voiced scripts of batch 4 stay invisible. Members that are not live are silently skipped.
 */
import { RESET_BY_ID, type ResetTrack } from './resets'

export interface ResetPack {
  id: string
  title: string
  sub: string
  /** Every id here must be live for the pack to show. */
  core: string[]
  /** Full order, core and supporting resets. Not-live ids are skipped. */
  order: string[]
}

export const PACKS: ResetPack[] = [
  {
    id: 'appraisal-deadline',
    title: 'Appraisal and deadline week',
    sub: 'For review season and the night before a big delivery',
    core: [
      'before-you-share-your-self-review',
      'after-you-read-your-rating',
      'the-night-before-a-deadline',
    ],
    order: [
      'before-you-share-your-self-review',
      'before-your-one-on-one',
      'after-you-read-your-rating',
      'after-a-tough-appraisal',
      'when-you-feel-criticised',
      'when-everything-feels-urgent',
      'too-much-to-do',
      'pick-the-one-thing',
      'the-night-before-a-deadline',
    ],
  },
  {
    id: 'sleep-wind-down',
    title: 'Switching off at night',
    sub: 'Three short steps for a mind that keeps working in bed',
    core: ['stop-replaying-the-day', 'write-tomorrows-first-task', 'the-last-screen-of-the-day'],
    order: [
      'close-the-laptop',
      'the-last-screen-of-the-day',
      'write-tomorrows-first-task',
      'stop-replaying-the-day',
      'before-sleep-park-tomorrow',
    ],
  },
  {
    id: 'desk-breaks',
    title: 'Desk breaks',
    sub: 'Under a minute each, eyes open, no mat',
    core: [
      'desk-eye-break',
      'desk-posture-reset',
      'desk-neck-release',
      'desk-stand-and-walk-break',
    ],
    order: [
      'desk-eye-break',
      'desk-posture-reset',
      'desk-neck-release',
      'desk-stand-and-walk-break',
    ],
  },
  {
    id: 'manager-moments',
    title: 'For managers',
    sub: 'After a tough meeting and before hard feedback',
    core: ['after-a-tough-team-meeting', 'before-giving-feedback'],
    order: [
      'after-a-tough-team-meeting',
      'before-giving-feedback',
      'before-a-difficult-conversation',
      'when-your-manager-asks-for-more',
    ],
  },
]

export function packTracks(
  p: ResetPack,
  byId: Record<string, ResetTrack> = RESET_BY_ID
): ResetTrack[] {
  return p.order.map((id) => byId[id]).filter((t): t is ResetTrack => !!t)
}

export function packIsLive(p: ResetPack, byId: Record<string, ResetTrack> = RESET_BY_ID): boolean {
  return p.core.every((id) => !!byId[id])
}

/** Packs to show in Explore right now. */
export function livePacks(byId: Record<string, ResetTrack> = RESET_BY_ID): ResetPack[] {
  return PACKS.filter((p) => packIsLive(p, byId))
}
