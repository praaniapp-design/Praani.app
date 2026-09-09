import type { PrimaryNeed, OnboardingGoal } from '../redux/moodSlice'
import type { HomeMoodPillId } from './homeMoodPills'
import type { MainStackParamList } from '../types'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import {
  resolveListenCoverUrl,
  resolveListenMediaUrl,
} from '../services/listen/resolveListenMediaUrl'

export type WellnessRecommendation = {
  title: string
  subtitle: string
  route: keyof MainStackParamList
  params?: MainStackParamList[keyof MainStackParamList]
}

type TimeBlock = 'am' | 'pm' | 'eve'

// ─── Session preset library ──────────────────────────────────────────────────

const REC = {
  // Breathe
  sigh: {
    title: 'Physiological sigh',
    subtitle: '1 minute · settle a stress spike',
    route: 'BreathingSession' as const,
    params: { techniqueId: 'physiological-sigh', durationSec: 60 },
  },
  box: {
    title: 'Box breathing',
    subtitle: '2 minutes · steady focus when you need it',
    route: 'BreathingSession' as const,
    params: { techniqueId: 'box', durationSec: 120 },
  },
  boxLong: {
    title: 'Box breathing',
    subtitle: '3 minutes · longer focus anchor',
    route: 'BreathingSession' as const,
    params: { techniqueId: 'box', durationSec: 180 },
  },
  coherent: {
    title: 'Coherent breath',
    subtitle: '2 minutes · even rhythm for balanced mood',
    route: 'BreathingSession' as const,
    params: { techniqueId: 'coherent', durationSec: 120 },
  },
  longExhale: {
    title: 'Long exhale',
    subtitle: "2 minutes · release the day's tension",
    route: 'BreathingSession' as const,
    params: { techniqueId: 'long-exhale', durationSec: 120 },
  },
  ujjayi: {
    title: 'Ujjayi breath',
    subtitle: '2 minutes · soft ocean rhythm for focus',
    route: 'BreathingSession' as const,
    params: { techniqueId: 'ujjayi', durationSec: 120 },
  },
  diaphragmatic: {
    title: 'Diaphragmatic breath',
    subtitle: '2 minutes · settle the nervous system',
    route: 'BreathingSession' as const,
    params: { techniqueId: 'diaphragmatic', durationSec: 120 },
  },
  diaphragmaticLong: {
    title: 'Diaphragmatic breath',
    subtitle: '3 minutes · deeper settle before rest',
    route: 'BreathingSession' as const,
    params: { techniqueId: 'diaphragmatic', durationSec: 180 },
  },
  deepCalm: {
    title: 'Deep calm',
    subtitle: '2 minutes · slow breath for steady mood',
    route: 'BreathingSession' as const,
    params: { techniqueId: 'deep-calm', durationSec: 120 },
  },
  bhramari: {
    title: 'Bhramari breath',
    subtitle: '2 minutes · humming calm for a racing mind',
    route: 'BreathingSession' as const,
    params: { techniqueId: 'bhramari', durationSec: 120 },
  },

  // Yoga
  morningFlow: {
    title: 'Morning flow',
    subtitle: 'Gentle yoga · 12 min to wake the body',
    route: 'GuidedSession' as const,
    params: { courseId: 'morning-flow' },
  },
  energyQuick: {
    title: 'Quick energy flow',
    subtitle: '8 min · standing wake-up at home',
    route: 'GuidedSession' as const,
    params: { courseId: 'energy-quick-8' },
  },
  energyBoost: {
    title: 'Balanced flow',
    subtitle: '15 min · standing warriors and floor rest',
    route: 'GuidedSession' as const,
    params: { courseId: 'lunch-flow-15' },
  },
  energySun: {
    title: 'Sun energy flow',
    subtitle: '12 min · standing wake-up sequence',
    route: 'GuidedSession' as const,
    params: { courseId: 'energy-sun-12' },
  },
  lunchStanding: {
    title: 'Standing lunch reset',
    subtitle: '10 min · mid-day movement',
    route: 'GuidedSession' as const,
    params: { courseId: 'lunch-standing-10' },
  },
  focusBalance: {
    title: 'Focus balance',
    subtitle: '10 min · steady standing and balance',
    route: 'GuidedSession' as const,
    params: { courseId: 'focus-balance-10' },
  },
  calmBreathYoga: {
    title: 'Calm breath yoga',
    subtitle: '10 min · gentle movement with breath',
    route: 'GuidedSession' as const,
    params: { courseId: 'calm-breath-10' },
  },
  stressReliefYoga: {
    title: 'Stress relief yoga',
    subtitle: '15 min · release held tension',
    route: 'GuidedSession' as const,
    params: { courseId: 'stress-relief-15' },
  },
  eveningUnwind: {
    title: 'Evening unwind',
    subtitle: '10 min gentle yoga · release the day',
    route: 'GuidedSession' as const,
    params: { courseId: 'evening-unwind' },
  },
  hipOpener: {
    title: 'Hip opener',
    subtitle: '10 min floor stretches · prep for sleep',
    route: 'GuidedSession' as const,
    params: { courseId: 'hip-opener' },
  },
  hipLunch: {
    title: 'Hip release',
    subtitle: '12 min floor work · ease lower body',
    route: 'GuidedSession' as const,
    params: { courseId: 'hip-lunch-12' },
  },
  decompress: {
    title: 'Quick decompress',
    subtitle: '8 min · release built-up tension',
    route: 'GuidedSession' as const,
    params: { courseId: 'decompress-8' },
  },
  fullBodyStretch: {
    title: 'Full body stretch',
    subtitle: 'Gentle stretch · reset the whole body',
    route: 'GuidedSession' as const,
    params: { courseId: 'full-body-stretch' },
  },
  spineTwist: {
    title: 'Spine twist',
    subtitle: '12 min · unwind the back and sides',
    route: 'GuidedSession' as const,
    params: { courseId: 'spine-twist-12' },
  },
  bedtimeYoga: {
    title: 'Bedtime yoga',
    subtitle: '10 min yoga · gentle prep for sleep',
    route: 'GuidedSession' as const,
    params: { courseId: 'sleep-evening-10' },
  },

  soundTherapy: {
    title: 'Sound therapy',
    subtitle: 'Ambient loops · focus without distraction',
    route: 'SoundTherapy' as const,
    params: undefined,
  },
}

/** Build a MeditoPlayer recommendation from a bundled essentials session id. */
export function essentialsRec(
  sessionId: string,
  titleOverride?: string,
  subtitleOverride?: string,
  /** Optional salt so the same track can sit in multiple mood pools without fingerprint clash. */
  fingerprintSalt?: string
): WellnessRecommendation {
  const session = getBundledEssentialsCatalog().sessions.find((s) => s.id === sessionId)
  if (!session) {
    return {
      title: titleOverride ?? 'Meditation',
      subtitle: subtitleOverride ?? 'Open the listen studio',
      route: 'MeditoHome',
      params: undefined,
    }
  }
  const audioUrl = resolveListenMediaUrl(session.audioUrl)
  return {
    title: titleOverride ?? session.title,
    subtitle:
      subtitleOverride ?? `${session.durationLabel} · ${session.subtitle || 'guided listen'}`,
    route: 'MeditoPlayer',
    params: {
      source: 'essentials',
      trackId: session.id,
      fileId: session.fileId,
      audioUrl,
      remoteAudioUrl: audioUrl,
      title: session.title,
      coverUrl: resolveListenCoverUrl(session.coverUrl) ?? '',
      guideName: session.guideName ?? undefined,
      hasBackgroundSound: session.hasBackgroundSound,
      ...(fingerprintSalt ? { recommendKey: fingerprintSalt } : {}),
    },
  }
}

// Lazy-built so catalog import cost stays deferred until first recommend call.
let _meditateCache: Record<string, WellnessRecommendation> | null = null

function M(
  id: string,
  title?: string,
  subtitle?: string,
  fingerprintSalt?: string
): WellnessRecommendation {
  if (!_meditateCache) {
    _meditateCache = {}
  }
  const key = `${id}|${title ?? ''}|${subtitle ?? ''}|${fingerprintSalt ?? ''}`
  if (!_meditateCache[key]) {
    _meditateCache[key] = essentialsRec(id, title, subtitle, fingerprintSalt)
  }
  return _meditateCache[key]
}

/**
 * Disjoint multi-modality pools per home mood pill.
 * Fingerprints (route + params) never overlap across pills.
 * Each pool has ≥2 breathe, ≥2 yoga, ≥2 meditate.
 */
export const MOOD_PILL_POOLS: Record<HomeMoodPillId, WellnessRecommendation[]> = {
  // Maintain ease — gentle settle across modalities
  calm: [
    REC.coherent,
    REC.diaphragmatic,
    REC.calmBreathYoga,
    REC.decompress,
    M('essential-body-scan-3', 'Body scan', '3 min · settle into the body', 'pill:calm:body'),
    M(
      'essential-breathing-6',
      'Breathing meditation',
      '6 min · soft nervous-system reset',
      'pill:calm:breath'
    ),
  ],
  // Low energy — gentle lift (not wind-down)
  tired: [
    REC.box,
    REC.ujjayi,
    REC.morningFlow,
    REC.energyQuick,
    REC.energySun,
    M(
      'essential-breathing-6',
      'Breathing meditation',
      '6 min · short focus lift',
      'pill:tired:breath'
    ),
    M('essential-body-scan-3', 'Body scan', '3 min · wake gently into the body', 'pill:tired:body'),
  ],
  // Stressed — downregulate spike
  anxious: [
    REC.sigh,
    REC.bhramari,
    REC.stressReliefYoga,
    REC.spineTwist,
    M(
      'essential-breathing-6',
      'Breathing meditation',
      '6 min · guided calm',
      'pill:anxious:breath'
    ),
    M(
      'essential-complete-19',
      'Complete meditation',
      '19 min · deeper release',
      'pill:anxious:complete'
    ),
  ],
  // Focused — steady clarity
  focused: [
    REC.deepCalm,
    REC.boxLong,
    REC.focusBalance,
    REC.energyBoost,
    M('essential-body-scan-3', 'Body scan', '3 min · clear and centered', 'pill:focused:body'),
    M(
      'essential-breathing-6',
      'Breathing meditation',
      '6 min · focus with breath',
      'pill:focused:breath'
    ),
    REC.soundTherapy,
  ],
  // Winding down — release toward rest/sleep
  sleepy: [
    REC.longExhale,
    REC.diaphragmaticLong,
    REC.eveningUnwind,
    REC.bedtimeYoga,
    REC.hipOpener,
    M(
      'essential-complete-19',
      'Complete meditation',
      '19 min · full body wind-down',
      'pill:sleepy:complete'
    ),
    M('essential-body-scan-3', 'Body scan', '3 min · settle before sleep', 'pill:sleepy:body'),
  ],
}

export type RecKey = keyof typeof REC

/** Unique fingerprints across all static REC presets (not essentials). */
export const ALL_REC_PRESETS: WellnessRecommendation[] = Object.values(REC)

export function recommendationFingerprint(rec: WellnessRecommendation): string {
  return `${String(rec.route)}::${JSON.stringify(rec.params ?? null)}`
}

export function allMoodPillPresets(): WellnessRecommendation[] {
  return Object.values(MOOD_PILL_POOLS).flat()
}

// ─── Rotation helpers ────────────────────────────────────────────────────────

function hashString(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

function daysSinceEpoch(date: Date): number {
  return Math.floor(date.getTime() / 86400000)
}

export function timeBlockForHour(hour: number): TimeBlock {
  if (hour >= 5 && hour < 12) {
    return 'am'
  }
  if (hour >= 12 && hour < 17) {
    return 'pm'
  }
  return 'eve'
}

/**
 * Deterministic round-robin across a pool.
 * Same inputs + same day ⇒ same pick. Consecutive days cycle through siblings
 * before any repeat.
 */
export function pickRotating<T>(pool: readonly T[], date: Date, seedKey: string): T {
  if (pool.length === 0) {
    throw new Error('pickRotating: empty pool')
  }
  if (pool.length === 1) {
    return pool[0]
  }
  const seed = hashString(seedKey) % pool.length
  const idx = (daysSinceEpoch(date) + seed) % pool.length
  return pool[idx]
}

const isEvening = (h: number) => h >= 17 || h < 5
const isMorning = (h: number) => h >= 5 && h < 12
const isAfternoon = (h: number) => h >= 12 && h < 17

/**
 * Home mood-pill recommender: disjoint pools + day/time-block rotation.
 * Prefer {@link getMoodPrescription} for Mood Flow stacks; this remains the
 * quick-session fallback and legacy pool API.
 */
export function recommendFromMoodPill(
  pillId: HomeMoodPillId,
  hour: number = new Date().getHours(),
  date: Date = new Date()
): WellnessRecommendation {
  const pool = MOOD_PILL_POOLS[pillId]
  const block = timeBlockForHour(hour)
  return pickRotating(pool, date, `${pillId}:${block}`)
}

/**
 * Pick the single best session given a check-in (full Check-in / legacy cards).
 * Pools mix yoga + breathe + meditate and rotate by day + time block.
 */
export function recommendFromCheckin(
  primaryNeed: PrimaryNeed,
  stress: number,
  hour: number,
  date: Date = new Date()
): WellnessRecommendation {
  const block = timeBlockForHour(hour)

  if (stress >= 8) {
    return pickRotating(
      [REC.sigh, REC.bhramari, REC.stressReliefYoga, M('essential-breathing-6'), REC.spineTwist],
      date,
      `acute:${block}`
    )
  }

  if (primaryNeed === 'calm') {
    if (stress >= 7) {
      return pickRotating(
        [REC.sigh, REC.diaphragmatic, REC.bhramari, REC.decompress, M('essential-breathing-6')],
        date,
        `calm:high:${block}`
      )
    }
    return pickRotating(
      [
        REC.longExhale,
        REC.deepCalm,
        REC.diaphragmatic,
        REC.calmBreathYoga,
        M('essential-body-scan-3'),
        M('essential-breathing-6'),
      ],
      date,
      `calm:mod:${block}`
    )
  }

  if (primaryNeed === 'energy') {
    if (isMorning(hour)) {
      return pickRotating(
        [REC.morningFlow, REC.energySun, REC.energyQuick, REC.box, M('essential-body-scan-3')],
        date,
        'energy:am'
      )
    }
    if (isAfternoon(hour)) {
      return pickRotating(
        [
          REC.energyQuick,
          REC.lunchStanding,
          REC.energyBoost,
          REC.ujjayi,
          M('essential-breathing-6'),
        ],
        date,
        'energy:pm'
      )
    }
    return pickRotating(
      [REC.eveningUnwind, REC.decompress, REC.hipOpener, REC.coherent, M('essential-body-scan-3')],
      date,
      'energy:eve'
    )
  }

  if (primaryNeed === 'focus') {
    if (isMorning(hour)) {
      return pickRotating(
        [REC.box, REC.ujjayi, REC.deepCalm, REC.focusBalance, M('essential-breathing-6')],
        date,
        'focus:am'
      )
    }
    if (isAfternoon(hour)) {
      return pickRotating(
        [REC.coherent, REC.ujjayi, REC.boxLong, REC.energyBoost, M('essential-body-scan-3')],
        date,
        'focus:pm'
      )
    }
    return pickRotating(
      [REC.soundTherapy, REC.deepCalm, REC.coherent, REC.focusBalance, M('essential-body-scan-3')],
      date,
      'focus:eve'
    )
  }

  if (primaryNeed === 'rest') {
    if (hour >= 21 || hour < 5) {
      return pickRotating(
        [
          REC.bedtimeYoga,
          REC.hipOpener,
          REC.longExhale,
          M('essential-complete-19'),
          M('essential-body-scan-3'),
        ],
        date,
        'rest:night'
      )
    }
    if (isEvening(hour)) {
      return pickRotating(
        [
          REC.eveningUnwind,
          REC.decompress,
          REC.longExhale,
          REC.hipOpener,
          M('essential-complete-19'),
        ],
        date,
        'rest:eve'
      )
    }
    if (isMorning(hour)) {
      return pickRotating(
        [
          REC.longExhale,
          REC.deepCalm,
          REC.diaphragmatic,
          REC.calmBreathYoga,
          M('essential-breathing-6'),
        ],
        date,
        'rest:am'
      )
    }
    return pickRotating(
      [
        REC.hipOpener,
        REC.hipLunch,
        REC.eveningUnwind,
        M('essential-body-scan-3'),
        REC.diaphragmatic,
      ],
      date,
      'rest:aft'
    )
  }

  // clarity
  if (hour >= 21 || hour < 5) {
    return pickRotating(
      [REC.longExhale, REC.deepCalm, REC.bedtimeYoga, M('essential-complete-19')],
      date,
      'clarity:night'
    )
  }
  if (isMorning(hour) && hour < 9) {
    return pickRotating(
      [REC.morningFlow, REC.box, REC.energySun, M('essential-body-scan-3')],
      date,
      'clarity:early'
    )
  }
  if (isAfternoon(hour)) {
    return pickRotating(
      [REC.box, REC.coherent, REC.energyBoost, M('essential-breathing-6')],
      date,
      'clarity:aft'
    )
  }
  return pickRotating(
    [REC.coherent, REC.ujjayi, REC.eveningUnwind, M('essential-body-scan-3')],
    date,
    'clarity:eve'
  )
}

export function recommendFromOnboardingGoal(goal: OnboardingGoal): WellnessRecommendation {
  switch (goal) {
    case 'stress':
      return REC.sigh
    case 'focus':
      return REC.box
    case 'sleep':
      return REC.eveningUnwind
    case 'anxiety':
      return { ...REC.sigh, subtitle: '1 minute · steady a racing mind' }
    default:
      return REC.box
  }
}
