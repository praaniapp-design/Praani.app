import { YOGA_COURSES } from '../data/yoga-courses'
import { COLLECTION_BY_ID } from '../data/yoga/collections'
import type { YogaCourse } from '../data/yoga-types'
import { practiceDayKey } from '../utils/practiceDayKey'

const GOAL_TO_COLLECTION: Record<string, string> = {
  'Stress Relief': 'post-meeting-decompress',
  Flexibility: 'hip-lower-back',
  Strength: 'strength-posture',
  'Full Body': 'lunch-reset',
  'Energy & Flexibility': 'energy-boost',
  'Chair at Desk': 'chair-at-desk',
}

function hashString(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

export function todayIsoDay(date = new Date()): string {
  return practiceDayKey(date)
}

export function pickDailyCourse(preferredGoals: string[] = [], date = new Date()): YogaCourse {
  const day = todayIsoDay(date)
  const goal = preferredGoals[0] ?? 'Stress Relief'
  const collectionId = GOAL_TO_COLLECTION[goal] ?? 'desk-recovery'
  const pool = YOGA_COURSES.filter((c) => c.collection_id === collectionId)
  const candidates = pool.length > 0 ? pool : YOGA_COURSES
  const idx = hashString(`${day}:${collectionId}`) % candidates.length
  return candidates[idx]
}

export function dailyCollectionLabel(collectionId: string): string {
  return COLLECTION_BY_ID[collectionId]?.title ?? 'Wellness'
}

export function practicedToday(lastPracticeDay: string | null, date = new Date()): boolean {
  return lastPracticeDay === todayIsoDay(date)
}

export function distinctPracticeDaysInLast7(
  completedSessions: { completedAt: string }[],
  date = new Date()
): number {
  const days = new Set<string>()
  for (let i = 0; i < 7; i++) {
    const d = new Date(date.getTime() - i * 86400000)
    days.add(todayIsoDay(d))
  }
  const practiced = new Set(
    completedSessions.map((s) => practiceDayKey(s.completedAt)).filter((d) => days.has(d))
  )
  return practiced.size
}
