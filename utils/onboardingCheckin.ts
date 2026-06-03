import type { OnboardingGoal, PrimaryNeed } from '../redux/moodSlice'

/** Maps onboarding goal to today's check-in so Home skips duplicate questions. */
export function checkinFromOnboardingGoal(goal: OnboardingGoal): {
  mood: number
  energy: number
  stress: number
  primaryNeed: PrimaryNeed
} {
  switch (goal) {
    case 'stress':
      return { mood: 3, energy: 4, stress: 7, primaryNeed: 'calm' }
    case 'focus':
      return { mood: 4, energy: 6, stress: 5, primaryNeed: 'focus' }
    case 'sleep':
      return { mood: 4, energy: 3, stress: 4, primaryNeed: 'rest' }
    case 'anxiety':
      return { mood: 3, energy: 4, stress: 8, primaryNeed: 'calm' }
    default:
      return { mood: 4, energy: 5, stress: 5, primaryNeed: 'clarity' }
  }
}
