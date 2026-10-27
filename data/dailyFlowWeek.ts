import type { DailyRoutineStep } from './resetProtocols'
import { mondayBasedWeekdayIndex } from './weeklyFeaturedPractice'

export type DailyFlowDay = {
  weekdayIndex: number // 0=Mon .. 6=Sun
  title: string
  subtitle: string
  steps: DailyRoutineStep[]
}

// 3-breath rotation across the 7-day daily flow.
const DAILY_FLOW_BREATHE_TECHNIQUES: Array<'box' | 'physiological-sigh' | 'coherent'> = [
  'box',
  'physiological-sigh',
  'coherent',
]

function breatheTechniqueForWeekday(weekdayIndex: number): string {
  const idx = ((weekdayIndex % 3) + 3) % 3
  return DAILY_FLOW_BREATHE_TECHNIQUES[idx]!
}

/**
 * Desk/chair-first yoga rotation (studio-library ids only — must resolve via getYogaCourseById).
 * Weekdays lean seated/calm/decompress; weekend keeps a fuller / evening practice.
 */
const DAILY_FLOW_YOGA_COURSES = [
  'calm-breath-10', // Mon — seated desk calm
  'decompress-8', // Tue — post-meeting ease
  'easy-stretch-10', // Wed — gentle floor (no standing required)
  'focus-balance-10', // Thu — executive focus
  'lunch-standing-10', // Fri — lunch reset
  'morning-flow', // Sat — fuller practice
  'evening-unwind', // Sun — wind down
] as const

const DAILY_FLOW_YOGA_LABELS = [
  'Desk calm',
  'Decompress',
  'Easy stretch',
  'Focus balance',
  'Lunch standing',
  'Morning flow',
  'Evening unwind',
] as const

export function yogaCourseForWeekday(weekdayIndex: number): { courseId: string; label: string } {
  const idx = ((weekdayIndex % 7) + 7) % 7
  return {
    courseId: DAILY_FLOW_YOGA_COURSES[idx]!,
    label: DAILY_FLOW_YOGA_LABELS[idx]!,
  }
}

const DAILY_FLOW_WALK_MINUTES = 10

/**
 * Curated Mon–Sun daily flow (7 days).
 * Sequence (per day): Breathe -> Yoga -> Walk.
 */
export const WEEKLY_DAILY_FLOW: DailyFlowDay[] = [
  {
    weekdayIndex: 0,
    title: 'Monday Reset',
    subtitle: 'Desk-day plan · breathe, chair yoga, walk',
    steps: [
      {
        modality: 'breathe',
        techniqueId: breatheTechniqueForWeekday(0),
        durationSec: 120,
        label: 'Breathe',
      },
      { modality: 'yoga', courseId: 'calm-breath-10', label: 'Desk calm' },
      { modality: 'walk', targetMinutes: DAILY_FLOW_WALK_MINUTES, label: 'Walk' },
    ],
  },
  {
    weekdayIndex: 1,
    title: 'Tuesday Lift',
    subtitle: 'Desk-day plan · breathe, decompress, walk',
    steps: [
      {
        modality: 'breathe',
        techniqueId: breatheTechniqueForWeekday(1),
        durationSec: 120,
        label: 'Breathe',
      },
      { modality: 'yoga', courseId: 'decompress-8', label: 'Decompress' },
      { modality: 'walk', targetMinutes: DAILY_FLOW_WALK_MINUTES, label: 'Walk' },
    ],
  },
  {
    weekdayIndex: 2,
    title: 'Wednesday Open',
    subtitle: 'Desk-day plan · breathe, easy stretch, walk',
    steps: [
      {
        modality: 'breathe',
        techniqueId: breatheTechniqueForWeekday(2),
        durationSec: 120,
        label: 'Breathe',
      },
      { modality: 'yoga', courseId: 'easy-stretch-10', label: 'Easy stretch' },
      { modality: 'walk', targetMinutes: DAILY_FLOW_WALK_MINUTES, label: 'Walk' },
    ],
  },
  {
    weekdayIndex: 3,
    title: 'Thursday Focus',
    subtitle: 'Desk-day plan · breathe, focus balance, walk',
    steps: [
      {
        modality: 'breathe',
        techniqueId: breatheTechniqueForWeekday(3),
        durationSec: 120,
        label: 'Breathe',
      },
      { modality: 'yoga', courseId: 'focus-balance-10', label: 'Focus balance' },
      { modality: 'walk', targetMinutes: DAILY_FLOW_WALK_MINUTES, label: 'Walk' },
    ],
  },
  {
    weekdayIndex: 4,
    title: 'Friday Strength',
    subtitle: 'Desk-day plan · breathe, lunch standing, walk',
    steps: [
      {
        modality: 'breathe',
        techniqueId: breatheTechniqueForWeekday(4),
        durationSec: 120,
        label: 'Breathe',
      },
      { modality: 'yoga', courseId: 'lunch-standing-10', label: 'Lunch standing' },
      { modality: 'walk', targetMinutes: DAILY_FLOW_WALK_MINUTES, label: 'Walk' },
    ],
  },
  {
    weekdayIndex: 5,
    title: 'Saturday Full',
    subtitle: 'Weekend plan · breathe, morning flow, walk',
    steps: [
      {
        modality: 'breathe',
        techniqueId: breatheTechniqueForWeekday(5),
        durationSec: 120,
        label: 'Breathe',
      },
      { modality: 'yoga', courseId: 'morning-flow', label: 'Morning flow' },
      { modality: 'walk', targetMinutes: DAILY_FLOW_WALK_MINUTES, label: 'Walk' },
    ],
  },
  {
    weekdayIndex: 6,
    title: 'Sunday Ease',
    subtitle: 'Weekend plan · breathe, evening unwind, walk',
    steps: [
      {
        modality: 'breathe',
        techniqueId: breatheTechniqueForWeekday(6),
        durationSec: 120,
        label: 'Breathe',
      },
      { modality: 'yoga', courseId: 'evening-unwind', label: 'Evening unwind' },
      { modality: 'walk', targetMinutes: DAILY_FLOW_WALK_MINUTES, label: 'Walk' },
    ],
  },
]

/** Sensible 4-step starter when the user builds a custom daily flow. */
export const DEFAULT_CUSTOM_DAILY_FLOW: DailyRoutineStep[] = [
  {
    modality: 'breathe',
    techniqueId: 'box',
    durationSec: 120,
    label: 'Box breathing',
  },
  { modality: 'yoga', courseId: 'calm-breath-10', label: 'Desk calm' },
  { modality: 'walk', targetMinutes: 10, label: 'Walk · 10 min' },
  {
    modality: 'listen',
    soundTrackId: '60-second-reset',
    label: 'A Short Reset · 1:31',
  },
]

export function getDailyFlowForWeekday(weekdayIndex: number): DailyFlowDay {
  const idx = ((weekdayIndex % 7) + 7) % 7
  return WEEKLY_DAILY_FLOW[idx] ?? WEEKLY_DAILY_FLOW[0]
}

export function getTodayDailyFlow(date: Date = new Date()): DailyFlowDay {
  return getDailyFlowForWeekday(mondayBasedWeekdayIndex(date))
}
