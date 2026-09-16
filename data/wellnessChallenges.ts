/**
 * Wellness challenge catalog.
 * All activities in Release 1 use existing navigation routes — no new media.
 * Free-tier compatible: breathing techniques + walk sessions require no membership.
 */

export type ChallengeCategory = 'foundation' | 'movement' | 'sleep' | 'mindfulness' | 'desk'
export type WellnessStage = 'foundation' | 'momentum' | 'routine' | 'depth'

/**
 * A single coach-layer activity.
 * completionModality / completionCourseId are used to detect auto-completion
 * by watching yogaSlice.completedSessions — no "Mark done" button required.
 */
export type CoachActivity = {
  id: string
  title: string
  subtitle: string
  durationLabel: string
  /** Modality used to detect completion in completedSessions. */
  completionModality: 'breathe' | 'walk'
  /** courseId used to detect completion. techniqueId for breathe; 'active-walk' for walk. */
  completionCourseId: string
  /** React Navigation route name. */
  route: string
  /** Navigation params (cast at usage site). */
  params?: Record<string, unknown>
}

export type ChallengeDay = {
  dayNumber: number
  activity: CoachActivity
}

export type Challenge = {
  id: string
  /** Human-facing name shown in the UI. */
  userFacingTitle: string
  /** One-line tagline shown on the invitation card. */
  tagline: string
  durationDays: number
  category: ChallengeCategory
  /** Minimum user stage required to be offered this challenge. */
  requiredStage: WellnessStage
  days: ChallengeDay[]
}

// ─── Free-form 2-minute daily activity catalog ─────────────────────────────
// Rotated by day-of-year; all are free-tier breathing techniques.

export const TWO_MIN_ACTIVITIES: CoachActivity[] = [
  {
    id: 'box-2min',
    title: 'Box breathing',
    subtitle: 'Steady your mind before the day begins',
    durationLabel: '2 min',
    completionModality: 'breathe',
    completionCourseId: 'box',
    route: 'BreathingSession',
    params: { techniqueId: 'box', durationSec: 120 },
  },
  {
    id: 'sigh-1min',
    title: 'Physiological sigh',
    subtitle: 'Release a stress spike in sixty seconds',
    durationLabel: '1 min',
    completionModality: 'breathe',
    completionCourseId: 'physiological-sigh',
    route: 'BreathingSession',
    params: { techniqueId: 'physiological-sigh', durationSec: 60 },
  },
  {
    id: 'coherent-2min',
    title: 'Coherent breath',
    subtitle: 'Even rhythm for a steadier afternoon',
    durationLabel: '2 min',
    completionModality: 'breathe',
    completionCourseId: 'coherent',
    route: 'BreathingSession',
    params: { techniqueId: 'coherent', durationSec: 120 },
  },
  {
    id: 'exhale-2min',
    title: 'Long exhale',
    subtitle: "Let the day's tension go",
    durationLabel: '2 min',
    completionModality: 'breathe',
    completionCourseId: 'long-exhale',
    route: 'BreathingSession',
    params: { techniqueId: 'long-exhale', durationSec: 120 },
  },
  {
    id: 'diaphragmatic-2min',
    title: 'Diaphragmatic breath',
    subtitle: 'Ground yourself in two minutes',
    durationLabel: '2 min',
    completionModality: 'breathe',
    completionCourseId: 'diaphragmatic',
    route: 'BreathingSession',
    params: { techniqueId: 'diaphragmatic', durationSec: 120 },
  },
]

/** Pick today's free-form activity by rotating the catalog with day-of-year. */
export function getTodayFreeActivity(): CoachActivity {
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 0)
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return TWO_MIN_ACTIVITIES[dayOfYear % TWO_MIN_ACTIVITIES.length]!
}

// ─── Challenge catalog ──────────────────────────────────────────────────────

export const WELLNESS_CHALLENGES: Challenge[] = [
  {
    id: 'first-week',
    userFacingTitle: 'Your First Week',
    tagline: 'Seven small moments for yourself.',
    durationDays: 7,
    category: 'foundation',
    requiredStage: 'foundation',
    days: [
      {
        dayNumber: 1,
        activity: {
          id: 'fw-d1',
          title: 'Box breathing',
          subtitle: 'A two-minute anchor to start',
          durationLabel: '2 min',
          completionModality: 'breathe',
          completionCourseId: 'box',
          route: 'BreathingSession',
          params: { techniqueId: 'box', durationSec: 120 },
        },
      },
      {
        dayNumber: 2,
        activity: {
          id: 'fw-d2',
          title: 'Physiological sigh',
          subtitle: "Release what you're carrying today",
          durationLabel: '1 min',
          completionModality: 'breathe',
          completionCourseId: 'physiological-sigh',
          route: 'BreathingSession',
          params: { techniqueId: 'physiological-sigh', durationSec: 60 },
        },
      },
      {
        dayNumber: 3,
        activity: {
          id: 'fw-d3',
          title: 'Coherent breath',
          subtitle: 'Find your even rhythm',
          durationLabel: '2 min',
          completionModality: 'breathe',
          completionCourseId: 'coherent',
          route: 'BreathingSession',
          params: { techniqueId: 'coherent', durationSec: 120 },
        },
      },
      {
        dayNumber: 4,
        activity: {
          id: 'fw-d4',
          title: 'Five-minute walk',
          subtitle: 'Move your body, clear your head',
          durationLabel: '5 min',
          completionModality: 'walk',
          completionCourseId: 'active-walk',
          route: 'WalkHome',
          params: undefined,
        },
      },
      {
        dayNumber: 5,
        activity: {
          id: 'fw-d5',
          title: 'Long exhale',
          subtitle: 'Let the afternoon tension out',
          durationLabel: '2 min',
          completionModality: 'breathe',
          completionCourseId: 'long-exhale',
          route: 'BreathingSession',
          params: { techniqueId: 'long-exhale', durationSec: 120 },
        },
      },
      {
        dayNumber: 6,
        activity: {
          id: 'fw-d6',
          title: 'Five-minute walk',
          subtitle: 'Five minutes away from the screen',
          durationLabel: '5 min',
          completionModality: 'walk',
          completionCourseId: 'active-walk',
          route: 'WalkHome',
          params: undefined,
        },
      },
      {
        dayNumber: 7,
        activity: {
          id: 'fw-d7',
          title: 'Box breathing',
          subtitle: 'Seven days. You showed up.',
          durationLabel: '2 min',
          completionModality: 'breathe',
          completionCourseId: 'box',
          route: 'BreathingSession',
          params: { techniqueId: 'box', durationSec: 120 },
        },
      },
    ],
  },
]

export function getChallengeById(id: string): Challenge | undefined {
  return WELLNESS_CHALLENGES.find((c) => c.id === id)
}
