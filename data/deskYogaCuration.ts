/**
 * Desk yoga curation (docs/CONTENT-AUDIT-2026-10-15.md R1–R4, M8–M10).
 * The yoga + stretch libraries import every video a creator published. The hub shows only what fits a workday:
 *  - the desk-relevant playlists (see HUB_YOGA_PLAYLISTS),
 *  - videos of 20 minutes or less,
 *  - no off-brand items (sport-specific, wheelchair, trauma, HIIT, weight loss, ...),
 *  - one placement per video (the playlist that fits it best).
 * Pure data rules, no I/O. Source files stay untouched so a video can be restored by editing this list.
 */
import type { GuidedPlaylistId, GuidedVideo } from './guidedVideos'

/** Longest video the hub will show, in seconds. */
export const HUB_MAX_SEC = 20 * 60

/** Yoga playlists that make up Desk yoga (matches DeskMoveHub), in display order. The rest stay out of the hub. */
export const HUB_YOGA_PLAYLISTS: readonly GuidedPlaylistId[] = [
  'yoga_office_break_playlist',
  'yoga_neck_shoulder_playlist',
  'yoga_seated_chair_playlist',
  'yoga_back_pain_playlist',
  'yoga_stress_playlist',
]

/** Stretch videos worth keeping (short, plain stretch routines). The rest of that playlist is fitness. */
const STRETCH_KEEP = new Set([
  'ugswyoxxi74', // 16 Min Daily Stretch
  'gfzC9XMEypg', // 5 Min Full Body Cool Down
  'g_tea8ZNk5A', // 15 Min Full Body Stretch
  '1AGiq77wZ9c', // 8 Min Daily Stretching Routine
  's-7lyvblFNI', // Neck, Shoulder & Upper Back Relief
])

/** Off-brand for a workday product: sport-specific, accessibility-specific, trauma, fitness, travel. */
const OFF_BRAND =
  /swimmer|golfer|wheelchair|post traumatic|ptsd|hiit|dolphin|heart chakra|airplane|discipline|weight loss|creating space|trampoline|belly fat|better than a 1-hour|calisthenics|cyclist|strength|workout|self love|ahimsa|chronic pain|feeling scared|blanket/i

/** When a video appears in several playlists, it stays in the one that fits it best. */
const HOME_PLAYLIST: Record<string, GuidedPlaylistId> = {
  SedzswEwpPw: 'yoga_neck_shoulder_playlist', // Neck and Shoulder Relief
  'X3-gKPNyrTA': 'yoga_neck_shoulder_playlist', // 10-Min Neck, Shoulders, Upper Back
  tAUf7aajBWE: 'yoga_office_break_playlist', // Yoga at Your Desk
  NxC4LhOrMFw: 'yoga_office_break_playlist', // Hands, Fingers, Wrists
  jOfshreyu4w: 'yoga_stress_playlist', // 5-Min Quick Stress Fix
  QzhGqjlYU14: 'yoga_seated_chair_playlist', // 7-Min Yoga For Couch Potatoes
  'HtSSMx-LbQ4': 'yoga_stress_playlist', // Yoga To Slow Your Roll
}

/** True for playlists whose videos go through the curation rules. */
export function isCuratedPlaylist(id: GuidedPlaylistId): boolean {
  return (
    (HUB_YOGA_PLAYLISTS as readonly string[]).includes(id) || id === 'stretch_mobility_playlist'
  )
}

function secondsOf(v: GuidedVideo): number | null {
  if (typeof v.durationSec === 'number' && v.durationSec > 0) {
    return v.durationSec
  }
  const n = parseInt(v.durationLabel, 10)
  return /\d/.test(v.durationLabel) && Number.isFinite(n) ? n * 60 : null
}

/** Real duration label ("22 min"). The imported labels were rounded or wrong, so prefer the measured seconds. */
export function honestDurationLabel(v: GuidedVideo): string {
  if (typeof v.durationSec === 'number' && v.durationSec > 0) {
    return `${Math.max(1, Math.round(v.durationSec / 60))} min`
  }
  return v.durationLabel
}

export function isHubVideo(v: GuidedVideo, listOrder: readonly GuidedVideo[]): boolean {
  if (OFF_BRAND.test(v.title)) {
    return false
  }
  if (v.playlistId === 'stretch_mobility_playlist' && !STRETCH_KEEP.has(v.youtubeId)) {
    return false
  }
  const sec = secondsOf(v)
  if (sec === null || sec > HUB_MAX_SEC) {
    return false
  }
  const home = HOME_PLAYLIST[v.youtubeId]
  if (home && home !== v.playlistId) {
    return false
  }
  // No fixed home: keep the first placement in hub order.
  if (!home) {
    const first = listOrder.find((x) => x.youtubeId === v.youtubeId)
    if (first && first.id !== v.id) {
      return false
    }
  }
  return true
}

/**
 * Curated videos for a playlist, renumbered 1..n with honest durations.
 * `all` = every video of the curated playlists, in hub order (used for de-duplication).
 */
export function curateVideos(
  playlistId: GuidedPlaylistId,
  videos: readonly GuidedVideo[],
  all: readonly GuidedVideo[]
): GuidedVideo[] {
  return videos
    .filter((v) => isHubVideo(v, all))
    .map((v, i) => ({ ...v, order: i + 1, durationLabel: honestDurationLabel(v) }))
}
