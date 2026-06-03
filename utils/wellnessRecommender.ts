import type { PrimaryNeed } from '../redux/moodSlice'
import type { MainStackParamList } from '../types'
import type { OnboardingGoal } from '../redux/moodSlice'

export type WellnessRecommendation = {
  title: string
  subtitle: string
  route: keyof MainStackParamList
  params?: MainStackParamList[keyof MainStackParamList]
}

export function recommendFromCheckin(
  primaryNeed: PrimaryNeed,
  stress: number,
  hour: number
): WellnessRecommendation {
  if (stress >= 8 || primaryNeed === 'calm') {
    return {
      title: 'Physiological sigh',
      subtitle: '90-second cortisol reset',
      route: 'BreathingSession',
      params: { techniqueId: 'physiological-sigh', durationSec: 90 },
    }
  }
  if (primaryNeed === 'focus' || (hour >= 9 && hour <= 17)) {
    return {
      title: 'Box breathing',
      subtitle: '2-minute clarity · desk reset',
      route: 'BreathingSession',
      params: { techniqueId: 'box', durationSec: 120 },
    }
  }
  if (primaryNeed === 'rest' || hour >= 21) {
    if (hour >= 18 || primaryNeed === 'rest') {
      return {
        title: 'Evening unwind',
        subtitle: 'Gentle yoga · wind down',
        route: 'GuidedSession',
        params: { courseId: 'evening-unwind' },
      }
    }
    return {
      title: 'Long exhale',
      subtitle: '2-minute tension release',
      route: 'BreathingSession',
      params: { techniqueId: 'long-exhale', durationSec: 120 },
    }
  }
  if (primaryNeed === 'energy') {
    if (hour >= 5 && hour <= 11) {
      return {
        title: 'Morning flow',
        subtitle: 'Gentle yoga · 12 min',
        route: 'GuidedSession',
        params: { courseId: 'morning-flow' },
      }
    }
    return {
      title: 'Desk yoga reset',
      subtitle: '10 min at your chair',
      route: 'GuidedSession',
      params: { courseId: 'chair-professional-10' },
    }
  }
  return {
    title: 'Box breathing',
    subtitle: '2-minute clarity',
    route: 'BreathingSession',
    params: { techniqueId: 'box', durationSec: 120 },
  }
}

export function recommendFromOnboardingGoal(goal: OnboardingGoal): WellnessRecommendation {
  switch (goal) {
    case 'stress':
      return {
        title: 'Physiological sigh',
        subtitle: '90-second cortisol reset',
        route: 'BreathingSession',
        params: { techniqueId: 'physiological-sigh', durationSec: 90 },
      }
    case 'focus':
      return {
        title: 'Box breathing',
        subtitle: '2-minute clarity · desk reset',
        route: 'BreathingSession',
        params: { techniqueId: 'box', durationSec: 120 },
      }
    case 'sleep':
      return {
        title: 'Evening wind-down',
        subtitle: 'Gentle yoga · 15 min',
        route: 'GuidedSession',
        params: { courseId: 'evening-unwind' },
      }
    case 'anxiety':
      return {
        title: 'Physiological sigh',
        subtitle: 'Fast nervous system reset',
        route: 'BreathingSession',
        params: { techniqueId: 'physiological-sigh', durationSec: 90 },
      }
    default:
      return {
        title: 'Box breathing',
        subtitle: '2-minute clarity',
        route: 'BreathingSession',
        params: { techniqueId: 'box', durationSec: 120 },
      }
  }
}
