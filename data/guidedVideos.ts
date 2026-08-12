/**
 * Guided video catalogue — local first, same shape later maps to a DB.
 * Next video always stays inside the same playlist.
 */

import { DESK_YOGA_VIDEOS } from './deskYogaVideos'
import { PSYCH_HUB_WORKPLACE_VIDEOS } from './psychHubWorkplaceVideos'
import { YOGA_7_DAY_BEGINNER_VIDEOS } from './yoga7DayBeginnerVideos'
import { YOGA_30_DAY_VIDEOS } from './yoga30DayVideos'

export type GuidedPlaylistId =
  | 'calm_down_playlist'
  | 'breathe_calm_playlist'
  | 'health_at_work_playlist'
  | 'psychhub_workplace_playlist'
  | 'yoga_video_playlist'
  | 'yoga_30_day_playlist'
  | 'yoga_7_day_beginner_playlist'

export type GuidedLibraryId = 'guided' | 'yoga'

export type GuidedPlaylistKind = 'collection' | 'course'

/** Playlist-level watch window (Psych Hub series only). */
export type GuidedPlaybackTrim = {
  /** Seek here before first play (seconds). */
  startSec: number
  /** Stop this many seconds before the true end. */
  endPadSec: number
}

/** Optional per-video clip (e.g. desk yoga first 5 minutes). */
export type GuidedVideoPlaybackTrim = {
  startSec?: number
  /** Absolute stop time in the source video (seconds from 0). */
  endAtSec?: number
}

export type GuidedVideo = {
  id: string
  youtubeId: string
  playlistId: GuidedPlaylistId
  order: number
  title: string
  promise: string
  why: string
  benefits: string[]
  contextLabel?: string
  /** Breath pattern shorthand, e.g. Box 4-4-4-4 */
  pattern?: string
  durationLabel: string
  /** Raw YouTube duration in seconds (when known). */
  durationSec?: number
  /** Wellness pillar tag for this lesson */
  pillar?: string
  faceless?: boolean
  animation?: boolean
  /** Real body demo with no face in frame (desk yoga). */
  facelessBody?: boolean
  /** Show crisis resources before / with this lesson. */
  sensitiveDisclaimer?: boolean
  /** Per-video clip window — does not affect other libraries. */
  playbackTrim?: GuidedVideoPlaybackTrim
}

export type GuidedPlaylist = {
  id: GuidedPlaylistId
  title: string
  subtitle: string
  kind?: GuidedPlaylistKind
  category?: string
  badges?: string[]
  youtubePlaylistId?: string
  channel?: string
  /** When true, advance to next lesson after a short pause on end. */
  autoplayNext?: boolean
  /**
   * Watch window for every video in this playlist only.
   * Other libraries must leave this undefined.
   */
  playbackTrim?: GuidedPlaybackTrim
  /** Hub / hero display name override. */
  displayTitle?: string
  /**
   * When false, playlist opens from Wellness library only —
   * not listed inside the Guided studio hub.
   */
  showInStudioHub?: boolean
  /** Wellness library shelf this course belongs to. */
  library?: GuidedLibraryId
}

export const GUIDED_PLAYLISTS: GuidedPlaylist[] = [
  {
    id: 'breathe_calm_playlist',
    title: 'Guided breath',
    subtitle: 'Box, 4-7-8, coherent breathing — follow-along video sessions',
    kind: 'collection',
  },
  {
    id: 'calm_down_playlist',
    title: 'Calm the mind',
    subtitle: 'Stress and anxiety talks — watched in the app',
    kind: 'collection',
  },
  {
    id: 'health_at_work_playlist',
    title: 'Health at Work',
    subtitle: 'Corporate wellness course — 9 animated lessons for employee wellbeing',
    kind: 'course',
    category: 'corporate_employee_mental_emotional_wellness',
    badges: ['Corporate Course', 'Faceless Animation', 'HR Approved'],
    youtubePlaylistId: 'PLvoiraEd_KmSDoSfIJLLW18d5OnKTQMQp',
    channel: 'The Code Lucky',
    autoplayNext: true,
  },
  {
    id: 'psychhub_workplace_playlist',
    title: 'Mental Health & Workplace Wellness',
    displayTitle: 'Course: Mental Health and Workplace Wellness (25 Lessons)',
    subtitle: 'Psych Hub · 25 faceless animated lessons for employee mental health',
    kind: 'course',
    category: 'corporate_employee_mental_emotional_wellness',
    badges: ['Faceless Animation', 'Psych Hub', 'HR Approved', 'Desk Friendly'],
    youtubePlaylistId: 'PLIvnz6vjrZYcnNRQVDUD3fkdaCsORy-qb',
    channel: 'Psych Hub',
    autoplayNext: false,
    /** Strict: only this 25-video series starts at 10s and stops 6s early. */
    playbackTrim: { startSec: 10, endPadSec: 6 },
  },
  {
    id: 'yoga_video_playlist',
    title: 'Desk Yoga for Corporate',
    displayTitle: 'Course: Desk Yoga for Corporate (11 Lessons)',
    subtitle: 'Sarah Beth Yoga · body-only desk stretches for the workday',
    kind: 'course',
    category: 'corporate_desk_yoga',
    badges: ['No Face - Body Only', 'Desk Friendly', '5-Min'],
    youtubePlaylistId: 'PLP7Ou7uUiYzAP3RBUrQ5EOIT9IwreCDQp',
    channel: 'Sarah Beth Yoga',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_30_day_playlist',
    title: '30 Day Yoga Challenge',
    displayTitle: 'Course: 30 Day Yoga Challenge (30 Lessons)',
    subtitle: 'Sarah Beth Yoga · free 30-day full-body challenge',
    kind: 'course',
    category: 'yoga_30_day_challenge',
    badges: ['30 Day Challenge', 'No Face - Body Only', '~10 Min'],
    youtubePlaylistId: 'PLP7Ou7uUiYzBs5BcmRKguBaNLlcn1E5s5',
    channel: 'Sarah Beth Yoga',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_7_day_beginner_playlist',
    title: '7 Day Beginner Yoga',
    displayTitle: 'Course: 7 Day Beginner Yoga Challenge (7 Lessons)',
    subtitle: 'Sarah Beth Yoga · 10 minutes a day for complete beginners',
    kind: 'course',
    category: 'yoga_7_day_beginner_challenge',
    badges: ['7 Day Challenge', 'Beginner', 'No Face - Body Only'],
    youtubePlaylistId: 'PLP7Ou7uUiYzB1LMaRE2VWw0OX2cbt6O2p',
    channel: 'Sarah Beth Yoga',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
]

export const GUIDED_VIDEOS: GuidedVideo[] = [
  {
    id: 'breath-478-sleep',
    youtubeId: 'vBQ2HsNfFs0',
    playlistId: 'breathe_calm_playlist',
    order: 1,
    title: '5-Min 4-7-8 Sleep & Anxiety Breath',
    promise: 'Slow the nervous system before sleep or a spike',
    why: 'The 4-7-8 pattern lengthens the exhale cycle so your body reads safety again.',
    benefits: [
      'Inhale 4 · hold 7 · exhale 8',
      'Breathe & Calm · Sleep reset',
      'Five minutes, eyes soft, shoulders down',
    ],
    contextLabel: 'Before bed or after stress',
    pattern: 'Inhale 4 · Hold 7 · Exhale 8',
    durationLabel: '5 min',
  },
  {
    id: 'breath-coherent-55',
    youtubeId: '4IYZ1Ss093k',
    playlistId: 'breathe_calm_playlist',
    order: 2,
    title: 'Coherent 5.5 BPM — Balance Heart & Mind',
    promise: 'Steady rhythm for heart–mind balance',
    why: 'Coherent breathing at ~5.5 breaths per minute helps sync heart rate variability.',
    benefits: [
      'Inhale 4.4s · exhale 6.6s',
      'About 5.5 breaths per minute',
      'Breathe & Calm pillar',
    ],
    contextLabel: 'Mid-day reset',
    pattern: 'Coherent 5.5 breaths/min',
    durationLabel: '5 min',
  },
  {
    id: 'breath-box-2min',
    youtubeId: 'SzpR2JotWEA',
    playlistId: 'breathe_calm_playlist',
    order: 3,
    title: '2-Min Quick Calm Box Breath',
    promise: 'Fast box breath when pressure hits',
    why: 'Equal counts on all four phases give the mind a simple anchor under load.',
    benefits: [
      'Box 4-4-4-4 pattern',
      'Two minutes — desk or commute',
      'Work pressure · quick calm',
    ],
    contextLabel: 'Under work pressure',
    pattern: 'Box 4-4-4-4',
    durationLabel: '2 min',
  },
  {
    id: 'breath-box-5min',
    youtubeId: 'sBV3kzXsIvk',
    playlistId: 'breathe_calm_playlist',
    order: 4,
    title: '5-Min Box Breathing Focus Reset',
    promise: 'Clear the mental fog with steady box breath',
    why: 'A longer box session rebuilds focus when attention scatters.',
    benefits: ['Box 4-4-4-4 pattern', 'Focus & clarity pillar', 'Five minutes of even pacing'],
    contextLabel: 'Before deep work',
    pattern: 'Box 4-4-4-4',
    durationLabel: '5 min',
  },
  {
    id: 'breath-nervous-reset',
    youtubeId: 'KjXrCbRbrrI',
    playlistId: 'breathe_calm_playlist',
    order: 5,
    title: 'Nervous System Reset 4-4-6-2',
    promise: 'Extended exhale to downshift anxiety',
    why: 'The 4-4-6-2 ratio emphasises a long exhale — a direct signal to the vagus nerve.',
    benefits: [
      '4-4-6-2 breathing pattern',
      'Anxiety reset · emotional balance',
      'Ten minutes of guided pacing',
    ],
    contextLabel: 'When anxiety runs high',
    pattern: '4-4-6-2 (extended exhale)',
    durationLabel: '10 min',
  },
  {
    id: 'breath-48-heart',
    youtubeId: 'wnbhdT0WTa4',
    playlistId: 'breathe_calm_playlist',
    order: 6,
    title: 'Lower Heart Rate 4-8 Breath',
    promise: 'Slow the heart with a long exhale',
    why: 'Doubling the exhale against the inhale helps the body shift toward rest.',
    benefits: [
      'Inhale 4 · exhale 8',
      'Breathe & Calm · sleep reset',
      'Ten minutes to settle the pulse',
    ],
    contextLabel: 'When heart rate feels elevated',
    pattern: 'Inhale 4 · Exhale 8',
    durationLabel: '10 min',
  },
  {
    id: 'handle-stress',
    youtubeId: 'GIOAwvmHYuY',
    playlistId: 'calm_down_playlist',
    order: 1,
    title: 'How to handle stress',
    promise: 'Turn a spike into something you can use',
    why: 'A practical reset when pressure hits — settle the body, then choose one clear next step.',
    benefits: [
      'Reframe stress as energy you can steer, not only threat',
      'Three strategies for tense moments at work',
      'Leave with one small action for the next hour',
    ],
    contextLabel: 'Use when pressure spikes',
    durationLabel: '14 min',
  },
  {
    id: 'overcome-anxiety',
    youtubeId: '8ukNTehSGmk',
    playlistId: 'calm_down_playlist',
    order: 2,
    title: 'How to overcome anxiety',
    promise: 'Stay steady when you already know it is coming',
    why: 'Anticipation often hurts more than the moment itself — name the wave, slow the breath, move forward.',
    benefits: [
      'Name the anticipation before it builds',
      'Slow the breath without fighting the feeling',
      'Walk into the next hour with one clear action',
    ],
    contextLabel: 'Use before a hard conversation',
    durationLabel: '12 min',
  },
  // Health at Work — Corporate Wellness Course (The Code Lucky)
  {
    id: 'haw-posture',
    youtubeId: 'EKQ2P5SuNyg',
    playlistId: 'health_at_work_playlist',
    order: 1,
    title: 'Health at Work: Posture',
    promise: 'Protect your body at the desk',
    why: 'Simple posture habits that reduce strain during long work days.',
    benefits: ['Desk posture basics', 'Work Pressure pillar', 'Faceless animation'],
    contextLabel: 'Lesson 1 of 9',
    pillar: 'Work Pressure',
    faceless: true,
    animation: true,
    durationLabel: '3 min',
  },
  {
    id: 'haw-food-drink',
    youtubeId: 'R5vjKdFZN8M',
    playlistId: 'health_at_work_playlist',
    order: 2,
    title: 'Health at Work: Food and Drink',
    promise: 'Fuel the workday without the crash',
    why: 'Practical food and drink choices that support energy at work.',
    benefits: ['Workplace nutrition cues', 'Work Pressure pillar', 'Faceless animation'],
    contextLabel: 'Lesson 2 of 9',
    pillar: 'Work Pressure',
    faceless: true,
    animation: true,
    durationLabel: '3 min',
  },
  {
    id: 'haw-short-breaks',
    youtubeId: 'uyBu3o37OHs',
    playlistId: 'health_at_work_playlist',
    order: 3,
    title: 'Health at Work: Short Breaks',
    promise: 'Reset focus with short, real breaks',
    why: 'Why micro-breaks restore attention and reduce pressure buildup.',
    benefits: ['Break timing that sticks', 'Work Pressure pillar', 'Faceless animation'],
    contextLabel: 'Lesson 3 of 9',
    pillar: 'Work Pressure',
    faceless: true,
    animation: true,
    durationLabel: '3 min',
  },
  {
    id: 'haw-mental-health',
    youtubeId: 'L0iq68z05Dw',
    playlistId: 'health_at_work_playlist',
    order: 4,
    title: 'Health at Work: Mental Health',
    promise: 'Name workplace mental-health pressure early',
    why: 'Recognise stress signals and take small steps toward balance at work.',
    benefits: ['Emotional awareness at work', 'Emotional Balance pillar', 'Faceless animation'],
    contextLabel: 'Lesson 4 of 9',
    pillar: 'Emotional Balance',
    faceless: true,
    animation: true,
    durationLabel: '2 min',
  },
  {
    id: 'haw-smoking-alcohol',
    youtubeId: 'yUN7H2lGdIs',
    playlistId: 'health_at_work_playlist',
    order: 5,
    title: 'Health at Work: Smoking & Alcohol',
    promise: 'Clearer habits around substances at work',
    why: 'How smoking, alcohol, and drugs affect workplace health and emotional balance.',
    benefits: ['Habit awareness', 'Emotional Balance pillar', 'Faceless animation'],
    contextLabel: 'Lesson 5 of 9',
    pillar: 'Emotional Balance',
    faceless: true,
    animation: true,
    durationLabel: '2 min',
  },
  {
    id: 'haw-sickness',
    youtubeId: 'CCwdJGYlG5A',
    playlistId: 'health_at_work_playlist',
    order: 6,
    title: 'Health at Work: Sickness',
    promise: 'Handle sickness without panic spirals',
    why: 'Practical framing for illness, recovery, and returning to work calmly.',
    benefits: ['Recovery mindset', 'Anxiety Reset pillar', 'Faceless animation'],
    contextLabel: 'Lesson 6 of 9',
    pillar: 'Anxiety Reset',
    faceless: true,
    animation: true,
    durationLabel: '2 min',
  },
  {
    id: 'haw-physical-activity',
    youtubeId: '9HqgvaGltss',
    playlistId: 'health_at_work_playlist',
    order: 7,
    title: 'Health at Work: Physical Activity',
    promise: 'Move more even on busy workdays',
    why: 'Simple activity cues that lower anxiety and support physical resilience.',
    benefits: ['Movement at work', 'Anxiety Reset pillar', 'Faceless animation'],
    contextLabel: 'Lesson 7 of 9',
    pillar: 'Anxiety Reset',
    faceless: true,
    animation: true,
    durationLabel: '3 min',
  },
  {
    id: 'haw-sleep',
    youtubeId: 'lEsEDm3Gyvk',
    playlistId: 'health_at_work_playlist',
    order: 8,
    title: 'Health at Work: Sleep',
    promise: 'Protect sleep so work pressure does not own the night',
    why: 'Sleep habits that support recovery from work load.',
    benefits: ['Sleep and recovery', 'Work Pressure pillar', 'Faceless animation'],
    contextLabel: 'Lesson 8 of 9',
    pillar: 'Work Pressure',
    faceless: true,
    animation: true,
    durationLabel: '2 min',
  },
  {
    id: 'haw-washing-hands',
    youtubeId: 'toASzrnfJY8',
    playlistId: 'health_at_work_playlist',
    order: 9,
    title: 'Health at Work: Washing Hands',
    promise: 'Hygiene basics that protect the team',
    why: 'Hand hygiene as a simple, high-impact workplace health habit.',
    benefits: ['Hygiene at work', 'Work Pressure pillar', 'Faceless animation'],
    contextLabel: 'Lesson 9 of 9',
    pillar: 'Work Pressure',
    faceless: true,
    animation: true,
    durationLabel: '2 min',
  },
  ...PSYCH_HUB_WORKPLACE_VIDEOS,
  ...DESK_YOGA_VIDEOS,
  ...YOGA_30_DAY_VIDEOS,
  ...YOGA_7_DAY_BEGINNER_VIDEOS,
]

const BY_ID = new Map(GUIDED_VIDEOS.map((v) => [v.id, v]))
const PLAYLIST_BY_ID = new Map(GUIDED_PLAYLISTS.map((p) => [p.id, p]))

/** Playlists for Guided studio hub (excludes yoga library courses). */
export function activeGuidedPlaylists(): GuidedPlaylist[] {
  return GUIDED_PLAYLISTS.filter(
    (p) => p.showInStudioHub !== false && videosForPlaylist(p.id).length > 0
  )
}

/** Yoga Wellness-library courses that have at least one video. */
export function activeYogaPlaylists(): GuidedPlaylist[] {
  return GUIDED_PLAYLISTS.filter((p) => p.library === 'yoga' && videosForPlaylist(p.id).length > 0)
}

export function youtubeThumbUrl(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
}

export function youtubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}`
}

export function getGuidedVideoById(id: string): GuidedVideo | undefined {
  return BY_ID.get(id)
}

export function getGuidedPlaylist(id: GuidedPlaylistId): GuidedPlaylist | undefined {
  return PLAYLIST_BY_ID.get(id)
}

export function videosForPlaylist(playlistId: GuidedPlaylistId): GuidedVideo[] {
  return GUIDED_VIDEOS.filter((v) => v.playlistId === playlistId).sort((a, b) => a.order - b.order)
}

export function playlistSessionSummary(playlistId: GuidedPlaylistId): {
  count: number
  totalMinutesLabel: string
} {
  const list = videosForPlaylist(playlistId)
  const total = list.reduce((sum, v) => {
    const n = parseInt(v.durationLabel, 10)
    return sum + (Number.isFinite(n) ? n : 0)
  }, 0)
  return {
    count: list.length,
    totalMinutesLabel: total > 0 ? `~${total} min` : '',
  }
}

export function nextGuidedVideo(
  playlistId: GuidedPlaylistId,
  currentId: string,
  options?: { wrap?: boolean }
): GuidedVideo | undefined {
  const wrap = options?.wrap ?? true
  const list = videosForPlaylist(playlistId)
  if (list.length === 0) {
    return undefined
  }
  const idx = list.findIndex((v) => v.id === currentId)
  if (idx < 0) {
    return list[0]
  }
  if (idx + 1 < list.length) {
    return list[idx + 1]
  }
  return wrap ? list[0] : undefined
}

export function isGuidedCoursePlaylist(playlistId: GuidedPlaylistId): boolean {
  return getGuidedPlaylist(playlistId)?.kind === 'course'
}

export function playlistPillars(playlistId: GuidedPlaylistId): string[] {
  const set = new Set<string>()
  for (const v of videosForPlaylist(playlistId)) {
    if (v.pillar) {
      set.add(v.pillar)
    }
  }
  return Array.from(set)
}

/** Merge playlist + video trim. Video endAtSec wins for early stop clips. */
export function resolveGuidedPlaybackWindow(video: GuidedVideo): {
  startSec: number
  endPadSec: number
  endAtSec: number
} {
  const playlist = getGuidedPlaylist(video.playlistId)
  const startSec = Math.max(
    0,
    video.playbackTrim?.startSec ?? playlist?.playbackTrim?.startSec ?? 0
  )
  const endPadSec = Math.max(0, playlist?.playbackTrim?.endPadSec ?? 0)
  const endAtSec = Math.max(0, video.playbackTrim?.endAtSec ?? 0)
  return { startSec, endPadSec, endAtSec }
}
