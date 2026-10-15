export interface ListenTrackFile {
  id: string

  path: string

  duration: number
}

export interface ListenTrackAudio {
  guideName: string | null

  files: ListenTrackFile[]
}

export interface ListenTrackArtist {
  name: string

  path: string
}

export interface ListenTrack {
  id: string

  title: string

  subtitle: string | null

  description: string

  coverUrl: string

  isPublished: boolean

  isLiked: boolean

  hasBackgroundSound: boolean

  artist: ListenTrackArtist | null

  audio: ListenTrackAudio[]
}

export interface ListenPackItem {
  type: string

  id: string

  title: string

  subtitle: string | null

  coverUrl: string | null

  path: string

  isCompleted?: boolean
}

export interface ListenPack {
  id: string

  title: string

  subtitle: string | null

  coverUrl: string | null

  path: string | null

  description: string | null

  isPublished: boolean

  items: ListenPackItem[]
}

export interface ListenShortcut {
  id: string | null

  type: string | null

  title: string | null

  path: string | null

  icon: string | null

  isHighlighted: boolean
}

export interface ListenCarouselItem {
  id: string

  title: string

  subtitle: string

  coverUrl: string

  path: string | null

  type: string | null
}

export interface ListenQuote {
  id: string

  quote: string

  author: string
}

export interface ListenHome {
  greeting: string | null

  shortcuts: ListenShortcut[]

  carousel: ListenCarouselItem[]

  todayQuote: ListenQuote | null
}

export interface ListenBackgroundSound {
  id: string

  title: string

  path: string

  duration: number
}

export interface ListenTrackSearchResult {
  id: string

  title: string

  subtitle: string

  description: string

  coverUrl: string

  path: string
}

export type ListenFavoriteItemType = 'track' | 'pack' | 'breathe' | 'essentials-track'

export type ListenPlayerSource = 'essentials' | 'library'

export interface ListenFavoriteItem {
  id: string

  title: string

  subtitle?: string | null

  coverUrl?: string | null

  /** Local require() asset id for breathe tile */

  localImageKey?: 'breathe'

  type: ListenFavoriteItemType

  path?: string

  timestamp: number
}

export interface ListenDownloadedTrack {
  trackId: string

  fileId: string

  title: string

  subtitle?: string | null

  coverUrl: string

  localAudioPath: string

  remoteAudioUrl: string

  guideName?: string

  hasBackgroundSound?: boolean

  downloadedAt: number
}

export type ListenPlayerParams = {
  /** essentials = Praani owned library; extended = extra library (default). */
  source?: ListenPlayerSource
  trackId: string
  fileId: string
  audioUrl: string
  title: string
  coverUrl: string
  guideName?: string
  hasBackgroundSound?: boolean
  remoteAudioUrl?: string
  /** Daily reset stack — advance when playback completes. */
  resetFlowId?: string
  resetStepIndex?: number
  /** Internal — unique mood-pool fingerprint only; ignored by the player. */
  recommendKey?: string
}
