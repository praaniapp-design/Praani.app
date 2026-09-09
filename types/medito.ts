export interface MeditoTrackFile {
  id: string

  path: string

  duration: number
}

export interface MeditoTrackAudio {
  guideName: string | null

  files: MeditoTrackFile[]
}

export interface MeditoTrackArtist {
  name: string

  path: string
}

export interface MeditoTrack {
  id: string

  title: string

  subtitle: string | null

  description: string

  coverUrl: string

  isPublished: boolean

  isLiked: boolean

  hasBackgroundSound: boolean

  artist: MeditoTrackArtist | null

  audio: MeditoTrackAudio[]
}

export interface MeditoPackItem {
  type: string

  id: string

  title: string

  subtitle: string | null

  coverUrl: string | null

  path: string

  isCompleted?: boolean
}

export interface MeditoPack {
  id: string

  title: string

  subtitle: string | null

  coverUrl: string | null

  path: string | null

  description: string | null

  isPublished: boolean

  items: MeditoPackItem[]
}

export interface MeditoShortcut {
  id: string | null

  type: string | null

  title: string | null

  path: string | null

  icon: string | null

  isHighlighted: boolean
}

export interface MeditoCarouselItem {
  id: string

  title: string

  subtitle: string

  coverUrl: string

  path: string | null

  type: string | null
}

export interface MeditoQuote {
  id: string

  quote: string

  author: string
}

export interface MeditoHome {
  greeting: string | null

  shortcuts: MeditoShortcut[]

  carousel: MeditoCarouselItem[]

  todayQuote: MeditoQuote | null
}

export interface MeditoBackgroundSound {
  id: string

  title: string

  path: string

  duration: number
}

export interface MeditoTrackSearchResult {
  id: string

  title: string

  subtitle: string

  description: string

  coverUrl: string

  path: string
}

export type MeditoFavoriteItemType = 'track' | 'pack' | 'breathe' | 'essentials-track'

export type ListenPlayerSource = 'essentials' | 'medito'

export interface MeditoFavoriteItem {
  id: string

  title: string

  subtitle?: string | null

  coverUrl?: string | null

  /** Local require() asset id for breathe tile */

  localImageKey?: 'breathe'

  type: MeditoFavoriteItemType

  path?: string

  timestamp: number
}

export interface MeditoDownloadedTrack {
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

export type MeditoPlayerParams = {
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
