/**
 * Guided video catalogue — local first, same shape later maps to a DB.
 * Next video always stays inside the same playlist.
 */

export type GuidedPlaylistId = 'calm_down_playlist' | 'work_issues_playlist'

export type GuidedVideo = {
  id: string
  youtubeId: string
  playlistId: GuidedPlaylistId
  title: string
  promise: string
  why: string
  durationLabel: string
}

export type GuidedPlaylist = {
  id: GuidedPlaylistId
  title: string
  subtitle: string
}

export const GUIDED_PLAYLISTS: GuidedPlaylist[] = [
  {
    id: 'calm_down_playlist',
    title: 'Calm the mind',
    subtitle: 'Stress and anxiety — short films, watched in the app',
  },
  {
    id: 'work_issues_playlist',
    title: 'Work issues',
    subtitle: 'Meetings, pressure, and hard conversations',
  },
]

export const GUIDED_VIDEOS: GuidedVideo[] = [
  {
    id: 'handle-stress',
    youtubeId: 'GIOAwvmHYuY',
    playlistId: 'calm_down_playlist',
    title: 'How to handle stress',
    promise: 'Turn a spike into something you can use',
    why: 'When pressure hits, the body treats it as threat. This talk shows how a different story about stress can settle the nervous system — then you choose one small next step.',
    durationLabel: '14 min',
  },
  {
    id: 'overcome-anxiety',
    youtubeId: '8ukNTehSGmk',
    playlistId: 'calm_down_playlist',
    title: 'How to overcome anxiety',
    promise: 'Stay steady when you already know it is coming',
    why: 'Anticipation often hurts more than the moment itself. Use this to name the wave, slow the breath, and walk into the next hour with one clear action.',
    durationLabel: '12 min',
  },
]

const BY_ID = new Map(GUIDED_VIDEOS.map((v) => [v.id, v]))
const PLAYLIST_BY_ID = new Map(GUIDED_PLAYLISTS.map((p) => [p.id, p]))

export function youtubeThumbUrl(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
}

export function getGuidedVideoById(id: string): GuidedVideo | undefined {
  return BY_ID.get(id)
}

export function getGuidedPlaylist(id: GuidedPlaylistId): GuidedPlaylist | undefined {
  return PLAYLIST_BY_ID.get(id)
}

export function videosForPlaylist(playlistId: GuidedPlaylistId): GuidedVideo[] {
  return GUIDED_VIDEOS.filter((v) => v.playlistId === playlistId)
}

export function nextGuidedVideo(
  playlistId: GuidedPlaylistId,
  currentId: string
): GuidedVideo | undefined {
  const list = videosForPlaylist(playlistId)
  if (list.length === 0) {
    return undefined
  }
  const idx = list.findIndex((v) => v.id === currentId)
  if (idx < 0) {
    return list[0]
  }
  return list[(idx + 1) % list.length]
}
