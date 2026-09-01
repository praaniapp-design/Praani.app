import type { DailyCheckin, PrimaryNeed } from '../redux/moodSlice'

export type HomeMoodPillId = 'calm' | 'tired' | 'anxious' | 'focused' | 'sleepy'

export type HomeMoodPill = {
  id: HomeMoodPillId
  label: string
  icon: 'leaf-outline' | 'lightning' | 'pulse-outline' | 'sparkle' | 'moon-outline'
}

export const HOME_MOOD_PILLS: HomeMoodPill[] = [
  { id: 'calm', label: 'Feeling okay', icon: 'leaf-outline' },
  { id: 'tired', label: 'Low energy', icon: 'lightning' },
  { id: 'anxious', label: 'Feeling stressed', icon: 'pulse-outline' },
  { id: 'focused', label: 'Need focus', icon: 'sparkle' },
  { id: 'sleepy', label: 'Ready for sleep', icon: 'moon-outline' },
]

export function moodPillToCheckin(id: HomeMoodPillId): Omit<DailyCheckin, 'date'> {
  switch (id) {
    case 'calm':
      return { primaryNeed: 'calm', stress: 3, mood: 7, energy: 5 }
    case 'tired':
      // Low energy → gentle lift, not wind-down (sleepy owns rest)
      return { primaryNeed: 'energy', stress: 4, mood: 4, energy: 2 }
    case 'anxious':
      // stress 7 (not 8): keeps Stress reset reachable; CheckIn stress ≥ 8 still hits acute path
      return { primaryNeed: 'calm', stress: 7, mood: 4, energy: 6 }
    case 'focused':
      return { primaryNeed: 'focus', stress: 4, mood: 6, energy: 7 }
    case 'sleepy':
      return { primaryNeed: 'rest', stress: 3, mood: 5, energy: 2 }
    default:
      return { primaryNeed: 'clarity', stress: 4, mood: 6, energy: 5 }
  }
}

function pillDistance(pill: HomeMoodPillId, need: PrimaryNeed, stress: number): number {
  const target = moodPillToCheckin(pill)
  let d = 0
  if (target.primaryNeed !== need) {
    d += 2
  }
  d += Math.abs(target.stress - stress) * 0.5
  return d
}

/** Pick the mood pill closest to today's logged check-in. */
export function checkinToMoodPill(checkin: DailyCheckin): HomeMoodPillId {
  let best: HomeMoodPillId = 'calm'
  let bestScore = Infinity
  for (const pill of HOME_MOOD_PILLS) {
    const score = pillDistance(pill.id, checkin.primaryNeed, checkin.stress)
    if (score < bestScore) {
      bestScore = score
      best = pill.id
    }
  }
  return best
}

export function formatHomeDate(date = new Date()): string {
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}
