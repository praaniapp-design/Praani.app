import type { PrimaryNeed } from '../redux/moodSlice'
import type { MainStackParamList } from '../types'
import type { OnboardingGoal } from '../redux/moodSlice'

export type WellnessRecommendation = {
  title: string
  subtitle: string
  route: keyof MainStackParamList
  params?: MainStackParamList[keyof MainStackParamList]
}

// ─── Session preset library ──────────────────────────────────────────────────
// Each preset maps to a distinct session. No two presets should point to the
// same route+params so the recommendation engine doesn't repeat itself.

const REC = {
  // ── Breathe ──────────────────────────────────────────────────────────────
  sigh: {
    title: 'Physiological sigh',
    subtitle: '90 seconds · settle a stress spike',
    route: 'BreathingSession',
    params: { techniqueId: 'physiological-sigh', durationSec: 90 },
  },
  box: {
    title: 'Box breathing',
    subtitle: '2 minutes · steady focus at your desk',
    route: 'BreathingSession',
    params: { techniqueId: 'box', durationSec: 120 },
  },
  coherent: {
    title: 'Coherent breathing',
    subtitle: '2 minutes · balanced rhythm for sustained calm',
    route: 'BreathingSession',
    params: { techniqueId: 'coherent', durationSec: 120 },
  },
  longExhale: {
    title: 'Long exhale',
    subtitle: "2 minutes · release the day's tension",
    route: 'BreathingSession',
    params: { techniqueId: 'long-exhale', durationSec: 120 },
  },
  pursedLip: {
    title: 'Pursed-lip breathing',
    subtitle: '2 minutes · slow racing breath on the go',
    route: 'BreathingSession',
    params: { techniqueId: 'pursed-lip', durationSec: 120 },
  },

  // ── Yoga ─────────────────────────────────────────────────────────────────
  morningFlow: {
    title: 'Morning flow',
    subtitle: 'Gentle yoga · 12 min to wake the body',
    route: 'GuidedSession',
    params: { courseId: 'morning-flow' },
  },
  deskYoga: {
    title: 'Desk yoga reset',
    subtitle: '10 min at your chair · no mat needed',
    route: 'GuidedSession',
    params: { courseId: 'chair-professional-10' },
  },
  energyBoost: {
    title: 'Energy yoga',
    subtitle: '15 min · standing energy flow for the workday',
    route: 'GuidedSession',
    params: { courseId: 'corporate-energy-15' },
  },
  eveningUnwind: {
    title: 'Evening unwind',
    subtitle: '8 min gentle yoga · release the day',
    route: 'GuidedSession',
    params: { courseId: 'evening-unwind' },
  },
  hipOpener: {
    title: 'Hip opener',
    subtitle: '10 min floor stretches · prep for sleep',
    route: 'GuidedSession',
    params: { courseId: 'hip-opener' },
  },
  bedtimeYoga: {
    title: 'Bedtime yoga',
    subtitle: '10 min yoga · gentle prep for sleep',
    route: 'GuidedSession',
    params: { courseId: 'sleep-evening-10' },
  },

  // ── Listen ───────────────────────────────────────────────────────────────
  bodyFocus: {
    title: 'Quick focus meditation',
    subtitle: '5 min · powerful reset for clarity',
    route: 'MeditoHome',
    params: undefined,
  },
  deepRelax: {
    title: 'Deep relaxation',
    subtitle: '10 min · full nervous system reset',
    route: 'MeditoHome',
    params: undefined,
  },
  sleepAudio: {
    title: 'Deep sleep audio',
    subtitle: '8 min · drift into rest',
    route: 'MeditoHome',
    params: undefined,
  },
  soundTherapy: {
    title: 'Sound therapy',
    subtitle: 'Ambient loops · focus without distraction',
    route: 'SoundTherapy',
    params: undefined,
  },
} as const

// ─── Helpers ─────────────────────────────────────────────────────────────────

const isEvening = (h: number) => h >= 17 || h < 5
const isMorning = (h: number) => h >= 5 && h < 12
const isAfternoon = (h: number) => h >= 12 && h < 17

/**
 * Pick the single best session given a check-in.
 *
 * Priority order:
 *   1. Acute stress (≥ 8) → always calm the spike first
 *   2. Stated primaryNeed → respect what the user said they need
 *   3. Time of day → tiebreaker when need is neutral
 */
export function recommendFromCheckin(
  primaryNeed: PrimaryNeed,
  stress: number,
  hour: number
): WellnessRecommendation {
  // ── Acute stress overrides everything ────────────────────────────────────
  if (stress >= 8) return REC.sigh

  // ── calm: nervous system down-regulation ─────────────────────────────────
  if (primaryNeed === 'calm') {
    // Very high stress → fastest tool
    if (stress >= 7) return REC.sigh
    // Moderate stress → slower, steadier
    return isEvening(hour) ? REC.longExhale : REC.pursedLip
  }

  // ── energy: lift without overstimulating ─────────────────────────────────
  if (primaryNeed === 'energy') {
    if (isMorning(hour)) return REC.morningFlow // full standing wake-up
    if (isAfternoon(hour)) return REC.energyBoost // hips + breath for slump
    return REC.deskYoga // evening: light movement
  }

  // ── focus: steady without hype ───────────────────────────────────────────
  if (primaryNeed === 'focus') {
    if (isMorning(hour)) return REC.box // classic focus anchor
    if (isAfternoon(hour)) return REC.coherent // longer sustained calm
    return REC.soundTherapy // evening: ambient focus
  }

  // ── rest: wind-down to sleep ─────────────────────────────────────────────
  if (primaryNeed === 'rest') {
    if (hour >= 21 || hour < 5) return REC.bedtimeYoga // prep the body for sleep
    if (isEvening(hour)) return REC.eveningUnwind // earlier evening release
    if (isMorning(hour)) return REC.longExhale // morning rest need → gentle
    return REC.hipOpener // afternoon rest → stretch
  }

  // ── clarity (Steady / default) ───────────────────────────────────────────
  if (hour >= 21 || hour < 5) return REC.longExhale
  if (isMorning(hour) && hour < 9) return REC.morningFlow
  if (isAfternoon(hour)) return REC.box
  return REC.coherent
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
      return { ...REC.sigh, subtitle: '90 seconds · steady a racing mind' }
    default:
      return REC.box
  }
}
