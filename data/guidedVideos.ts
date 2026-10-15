/**
 * Guided video catalogue — local first, same shape later maps to a DB.
 * Next video always stays inside the same playlist.
 */

import { EXTERNAL_VIDEO_ENABLED } from './externalVideo'
import { DESK_YOGA_VIDEOS } from './deskYogaVideos'
import { HUB_YOGA_PLAYLISTS, curateVideos, isCuratedPlaylist } from './deskYogaCuration'
import { PSYCH_HUB_WORKPLACE_VIDEOS } from './psychHubWorkplaceVideos'
import { YOGA_7_DAY_BEGINNER_VIDEOS } from './yoga7DayBeginnerVideos'
import { YOGA_30_DAY_VIDEOS } from './yoga30DayVideos'
import { YOGA_TOTAL_BODY_VIDEOS } from './yogaTotalBodyVideos'
import { YOGA_OFFICE_BREAK_VIDEOS } from './yogaOfficeBreakVideos'
import { YOGA_NECK_SHOULDER_VIDEOS } from './yogaNeckShoulderVideos'
import { YOGA_STRESS_VIDEOS } from './yogaStressVideos'
import { YOGA_FLEXIBILITY_VIDEOS } from './yogaFlexibilityVideos'
import { YOGA_SEATED_CHAIR_VIDEOS } from './yogaSeatedChairVideos'
import { YOGA_ANXIETY_VIDEOS } from './yogaAnxietyVideos'
import { YOGA_BACK_PAIN_VIDEOS } from './yogaBackPainVideos'
import { YOGA_BEDTIME_VIDEOS } from './yogaBedtimeVideos'
import { YOGA_HIPS_CORE_VIDEOS } from './yogaHipsCoreVideos'
import { YOGA_MORNING_WAKE_UP_VIDEOS } from './yogaMorningWakeUpVideos'
import { YOGA_WEIGHT_LOSS_VIDEOS } from './yogaWeightLossVideos'
import { STRETCH_MOBILITY_VIDEOS } from './stretchMobilityVideos'
import { DAILY_WORKOUT_VIDEOS } from './dailyWorkoutVideos'
import { BK_MEDITATION_VIDEOS } from './bkMeditationVideos'

export type GuidedPlaylistId =
  | 'calm_down_playlist'
  | 'breathe_calm_playlist'
  | 'health_at_work_playlist'
  | 'psychhub_workplace_playlist'
  | 'yoga_video_playlist'
  | 'yoga_30_day_playlist'
  | 'yoga_7_day_beginner_playlist'
  | 'yoga_total_body_playlist'
  | 'yoga_office_break_playlist'
  | 'yoga_neck_shoulder_playlist'
  | 'yoga_stress_playlist'
  | 'yoga_flexibility_playlist'
  | 'yoga_seated_chair_playlist'
  | 'yoga_anxiety_playlist'
  | 'yoga_back_pain_playlist'
  | 'yoga_bedtime_playlist'
  | 'yoga_hips_core_playlist'
  | 'yoga_morning_wake_up_playlist'
  | 'yoga_weight_loss_playlist'
  | 'stretch_mobility_playlist'
  | 'daily_workout_week_playlist'
  | 'bk_meditation_playlist'

export type GuidedLibraryId = 'guided' | 'yoga' | 'stretch' | 'workout' | 'meditation'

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

const GUIDED_PLAYLISTS_CATALOGUE: GuidedPlaylist[] = [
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
    badges: ['Corporate Course', 'Faceless Animation'],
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
    badges: ['Faceless Animation', 'Psych Hub', 'Desk Friendly'],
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
  {
    id: 'yoga_total_body_playlist',
    title: 'Total Body Yoga',
    displayTitle: 'Course: Total Body Yoga (28 Lessons)',
    subtitle: 'Yoga With Adriene · core and total-body strength practices',
    kind: 'course',
    category: 'yoga_total_body_core',
    badges: ['Total Body', 'Core Focus', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-UzzrFSsKAzMbmFMAChWKQm5x',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_office_break_playlist',
    title: 'Office Break Yoga',
    displayTitle: 'Course: Office Break Yoga (9 Lessons)',
    subtitle: 'Yoga With Adriene · short desk, lunch, and stress-reset practices',
    kind: 'course',
    category: 'yoga_office_break',
    badges: ['Office Break', 'Desk Friendly', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-UzziN5FGuxItfxlbHVrrk7jt',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_neck_shoulder_playlist',
    title: 'Neck & Shoulder Relief',
    displayTitle: 'Course: Yoga for Neck and Shoulder Relief (8 Lessons)',
    subtitle: 'Yoga With Adriene · upper-back, neck, and shoulder practices',
    kind: 'course',
    category: 'yoga_neck_shoulder_relief',
    badges: ['Neck & Shoulders', 'Desk Tension', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-UzyxPQu46qfDjT9068AUIHoA',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_stress_playlist',
    title: 'Yoga for Stress',
    displayTitle: 'Course: Yoga for Stress (23 Lessons)',
    subtitle:
      'Yoga With Adriene · stress-melt, pressure release, and nervous-system reset practices',
    kind: 'course',
    category: 'yoga_stress_relief',
    badges: ['Stress Relief', 'Nervous System', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-Uzytt2xll_JwFbd3WYJyOtT4',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_flexibility_playlist',
    title: 'Yoga for Flexibility',
    displayTitle: 'Course: Yoga for Flexibility (13 Lessons)',
    subtitle: 'Yoga With Adriene · deep stretch, hips, hamstrings, and mobility practices',
    kind: 'course',
    category: 'yoga_flexibility',
    badges: ['Flexibility', 'Deep Stretch', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-UzwZs3GBQeOoAp31-_IBq4Ky',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_seated_chair_playlist',
    title: 'Seated & Chair Yoga',
    displayTitle: 'Course: Seated & Chair Yoga (10 Lessons)',
    subtitle:
      'Yoga With Adriene · chair, wheelchair, and stay-put practices for limited space or mobility',
    kind: 'course',
    category: 'yoga_seated_chair',
    badges: ['Seated', 'Chair Friendly', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-Uzwadfy44g9nYlDcTt8IB-3T',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_anxiety_playlist',
    title: 'Yoga for Anxiety',
    displayTitle: 'Course: Yoga for Anxiety (16 Lessons)',
    subtitle: 'Yoga With Adriene · calm the nerves, panic support, and anxiety-focused practices',
    kind: 'course',
    category: 'yoga_anxiety_relief',
    badges: ['Anxiety Reset', 'Calm the Nerves', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-UzxO26jdbw2TPHcbRDKmFtZf',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_back_pain_playlist',
    title: 'Yoga for Back Pain',
    displayTitle: 'Course: Yoga for Back Pain (16 Lessons)',
    subtitle: 'Yoga With Adriene · low back, upper back, spine, and posture-support practices',
    kind: 'course',
    category: 'yoga_back_pain',
    badges: ['Back Pain', 'Spine Care', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-UzywNCo0zRu9dduvlNXzfDyk',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_bedtime_playlist',
    title: 'Bedtime Yoga',
    displayTitle: 'Course: Bedtime Yoga (18 Lessons)',
    subtitle: 'Yoga With Adriene · wind-down, restorative, and sleep-ready evening practices',
    kind: 'course',
    category: 'yoga_bedtime',
    badges: ['Bedtime', 'Wind Down', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-UzxlcWgUFYAcnNInS3SNe6Fs',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_hips_core_playlist',
    title: 'Hips & Core Yoga',
    displayTitle: 'Course: Hips & Core Yoga (47 Lessons)',
    subtitle: 'Yoga With Adriene · hip mobility, core strength, and short supporting practices',
    kind: 'course',
    category: 'yoga_hips_core',
    badges: ['Hips & Core', 'Core Strength', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-UzxL6NjFMYD5-vESNii8_aLi',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_morning_wake_up_playlist',
    title: 'Morning Wake Up Yoga',
    displayTitle: 'Course: Morning Wake Up Yoga (15 Lessons)',
    subtitle: 'Yoga With Adriene · gentle wake-ups, energizing flows, and sunrise practices',
    kind: 'course',
    category: 'yoga_morning_wake_up',
    badges: ['Morning', 'Wake Up', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-UzxMFVoPmxcPX1MOeLyV5uKQ',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'yoga_weight_loss_playlist',
    title: 'Yoga for Weight Loss',
    displayTitle: 'Course: Yoga for Weight Loss (24 Lessons)',
    subtitle: 'Yoga With Adriene · power flows, core strength, and fat-burning practices',
    kind: 'course',
    category: 'yoga_weight_loss',
    badges: ['Weight Loss', 'Power Flow', 'Yoga With Adriene'],
    youtubePlaylistId: 'PLui6Eyny-Uzx2jQYA8MS73ND2kUMHyII8',
    channel: 'Yoga With Adriene',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'yoga',
  },
  {
    id: 'stretch_mobility_playlist',
    title: 'Stretch & Mobility',
    displayTitle: 'Course: Stretch & Mobility (19 Lessons)',
    subtitle: 'Daily stretch, flexibility, and mobility follow-alongs',
    kind: 'course',
    category: 'stretch_mobility',
    badges: ['Stretch', 'Mobility', 'Follow along'],
    channel: 'Free stretch videos on YouTube · various creators',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'stretch',
  },
  {
    id: 'daily_workout_week_playlist',
    title: 'Daily Workout',
    displayTitle: 'Course: Daily Workout (7 Days)',
    subtitle: 'Monday to Sunday follow-along workouts',
    kind: 'course',
    category: 'daily_workout_week',
    badges: ['Mon-Sun', '30 Min', 'Follow along'],
    channel: 'growingannanas',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'workout',
  },
  {
    id: 'bk_meditation_playlist',
    title: 'Raja Yoga videos',
    displayTitle: 'Raja Yoga videos',
    subtitle: 'Raja Yoga and sleep practices',
    kind: 'course',
    category: 'bk_meditation',
    badges: ['Stillness', 'Raja Yoga', 'Brahma Kumaris'],
    channel: 'Brahma Kumaris',
    autoplayNext: false,
    showInStudioHub: false,
    library: 'meditation',
  },
]

const GUIDED_VIDEOS_CATALOGUE: GuidedVideo[] = [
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
  ...YOGA_TOTAL_BODY_VIDEOS,
  ...YOGA_OFFICE_BREAK_VIDEOS,
  ...YOGA_NECK_SHOULDER_VIDEOS,
  ...YOGA_STRESS_VIDEOS,
  ...YOGA_FLEXIBILITY_VIDEOS,
  ...YOGA_SEATED_CHAIR_VIDEOS,
  ...YOGA_ANXIETY_VIDEOS,
  ...YOGA_BACK_PAIN_VIDEOS,
  ...YOGA_BEDTIME_VIDEOS,
  ...YOGA_HIPS_CORE_VIDEOS,
  ...YOGA_MORNING_WAKE_UP_VIDEOS,
  ...YOGA_WEIGHT_LOSS_VIDEOS,
  ...STRETCH_MOBILITY_VIDEOS,
  ...DAILY_WORKOUT_VIDEOS,
  ...BK_MEDITATION_VIDEOS,
]

/**
 * Praani ships only its own content. The follow-along video catalogue above came from third-party
 * creators, so it is switched off: every list the app reads is empty and no screen offers a video.
 * The raw catalogue stays here, dormant, until written permission exists (see docs/TODO-THIRD-PARTY-VIDEO-PERMISSION.md).
 */
export const GUIDED_PLAYLISTS: GuidedPlaylist[] = EXTERNAL_VIDEO_ENABLED
  ? GUIDED_PLAYLISTS_CATALOGUE
  : []
export const GUIDED_VIDEOS: GuidedVideo[] = EXTERNAL_VIDEO_ENABLED ? GUIDED_VIDEOS_CATALOGUE : []
/** Dormant catalogue for audits and tests only. Never import this into app UI. */
export const DORMANT_GUIDED_VIDEOS: GuidedVideo[] = GUIDED_VIDEOS_CATALOGUE
export const DORMANT_GUIDED_PLAYLISTS: GuidedPlaylist[] = GUIDED_PLAYLISTS_CATALOGUE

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
  // Desk yoga hub: only the desk-relevant playlists, in HUB_YOGA_PLAYLISTS order (see deskYogaCuration).
  return HUB_YOGA_PLAYLISTS.map((id) => PLAYLIST_BY_ID.get(id)).filter(
    (p): p is GuidedPlaylist => !!p && p.library === 'yoga' && videosForPlaylist(p.id).length > 0
  )
}

/** Stretch & Mobility library courses that have at least one video. */
export function activeStretchPlaylists(): GuidedPlaylist[] {
  return GUIDED_PLAYLISTS.filter(
    (p) => p.library === 'stretch' && videosForPlaylist(p.id).length > 0
  )
}

/** Workout library courses that have at least one video. */
export function activeWorkoutPlaylists(): GuidedPlaylist[] {
  return GUIDED_PLAYLISTS.filter(
    (p) => p.library === 'workout' && videosForPlaylist(p.id).length > 0
  )
}

/** Brahma Kumaris meditation library courses that have at least one video. */
export function activeMeditationPlaylists(): GuidedPlaylist[] {
  return GUIDED_PLAYLISTS.filter(
    (p) => p.library === 'meditation' && videosForPlaylist(p.id).length > 0
  )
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

const RAW_SORTED = (id: GuidedPlaylistId) =>
  GUIDED_VIDEOS.filter((v) => v.playlistId === id).sort((a, b) => a.order - b.order)

/** Every video of the curated playlists in hub order, for de-duplication. */
const CURATED_ALL: GuidedVideo[] = [
  ...HUB_YOGA_PLAYLISTS.flatMap((id) => RAW_SORTED(id)),
  ...RAW_SORTED('stretch_mobility_playlist'),
]
const CURATED_CACHE = new Map<GuidedPlaylistId, GuidedVideo[]>()

/** Full imported catalogue for a playlist, before workday curation (tests, audits, restore). */
export function rawVideosForPlaylist(playlistId: GuidedPlaylistId): GuidedVideo[] {
  return RAW_SORTED(playlistId)
}

/** Every yoga-library playlist, including those kept out of the Desk yoga hub. */
export function allYogaLibraryPlaylists(): GuidedPlaylist[] {
  return GUIDED_PLAYLISTS.filter((p) => p.library === 'yoga')
}

/** Playlist videos. Desk yoga + stretch go through the workday curation; other playlists are unchanged. */
export function videosForPlaylist(playlistId: GuidedPlaylistId): GuidedVideo[] {
  if (!isCuratedPlaylist(playlistId)) {
    return RAW_SORTED(playlistId)
  }
  let hit = CURATED_CACHE.get(playlistId)
  if (!hit) {
    hit = curateVideos(playlistId, RAW_SORTED(playlistId), CURATED_ALL)
    CURATED_CACHE.set(playlistId, hit)
  }
  return hit
}

/** First lesson in a playlist stays open as a preview. */
export function isPlaylistPreviewVideo(videoId: string): boolean {
  const video = getGuidedVideoById(videoId)
  if (!video) {
    return false
  }
  return videosForPlaylist(video.playlistId)[0]?.id === videoId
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

export type GuidedPlaylistProgress = {
  completedCount: number
  currentDay: number
  percentComplete: number
  nextVideo: GuidedVideo | undefined
  completedIds: Set<string>
  allComplete: boolean
}

/** Derive journey progress from completed-session ids (video.id stored as courseId). */
export function guidedPlaylistProgress(
  playlistId: GuidedPlaylistId,
  completedCourseIds: readonly string[]
): GuidedPlaylistProgress {
  const list = videosForPlaylist(playlistId)
  const inPlaylist = new Set(list.map((v) => v.id))
  const completedIds = new Set(completedCourseIds.filter((id) => inPlaylist.has(id)))
  const completedCount = list.filter((v) => completedIds.has(v.id)).length
  const nextIncomplete = list.find((v) => !completedIds.has(v.id))
  const allComplete = list.length > 0 && completedCount >= list.length
  const nextVideo = allComplete ? list[0] : nextIncomplete
  const currentDay = allComplete ? list.length : nextIncomplete?.order ?? 1
  const percentComplete = list.length === 0 ? 0 : Math.round((completedCount / list.length) * 100)
  return { completedCount, currentDay, percentComplete, nextVideo, completedIds, allComplete }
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

// Lesson counts in titles follow what the hub actually shows (curated), never a stale number.
for (const p of GUIDED_PLAYLISTS) {
  if (p.displayTitle && isCuratedPlaylist(p.id)) {
    const n = videosForPlaylist(p.id).length
    p.displayTitle = p.displayTitle.replace(/\(\d+ Lessons\)/, `(${n} Lessons)`)
  }
}
