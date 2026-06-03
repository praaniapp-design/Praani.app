import { YOGA_COURSES_ALL } from '../yoga-courses'
import type { YogaCourse } from '../yoga-types'

export type YogaProgramId =
  | 'starter-5'
  | 'consistency-21'
  | 'morning-7'
  | 'sleep-7'
  | 'high-performance-5'

export interface LocalProgramDay {
  dayIndex: number
  courseId: string
  title: string
}

export interface LocalProgramDefinition {
  id: YogaProgramId
  name: string
  description: string
  totalDays: number
  days: LocalProgramDay[]
}

/** Multi-day journeys — standing → floor progression. */
export const LOCAL_PROGRAMS: LocalProgramDefinition[] = [
  {
    id: 'high-performance-5',
    name: 'High-Performance Protocol',
    description:
      'Five days built for banking professionals — breath, desk yoga, sound focus, and recovery.',
    totalDays: 5,
    days: [
      { dayIndex: 1, courseId: 'calm-breath-10', title: 'Day 1 — Breath reset' },
      { dayIndex: 2, courseId: 'chair-professional-10', title: 'Day 2 — Desk yoga' },
      { dayIndex: 3, courseId: 'energy-quick-8', title: 'Day 3 — Energy flow' },
      { dayIndex: 4, courseId: 'stress-relief-15', title: 'Day 4 — Stress release' },
      { dayIndex: 5, courseId: 'evening-unwind', title: 'Day 5 — Full recovery' },
    ],
  },
  {
    id: 'starter-5',
    name: 'First Steps',
    description: 'Five gentle classes to learn center, standing, floor, and savasana.',
    totalDays: 5,
    days: [
      { dayIndex: 1, courseId: 'morning-flow', title: 'Day 1 — Morning class' },
      { dayIndex: 2, courseId: 'lunch-standing-10', title: 'Day 2 — Standing flow' },
      { dayIndex: 3, courseId: 'hip-lunch-12', title: 'Day 3 — Hips on the mat' },
      { dayIndex: 4, courseId: 'spine-twist-12', title: 'Day 4 — Twists' },
      { dayIndex: 5, courseId: 'evening-unwind', title: 'Day 5 — Savasana close' },
    ],
  },
  {
    id: 'morning-7',
    name: 'Morning Practice',
    description: 'One week of energizing standing flows to start your day.',
    totalDays: 7,
    days: [
      { dayIndex: 1, courseId: 'morning-flow', title: 'Day 1 — Center & stand' },
      { dayIndex: 2, courseId: 'energy-quick-8', title: 'Day 2 — Quick wake-up' },
      { dayIndex: 3, courseId: 'energy-sun-12', title: 'Day 3 — Sun flow' },
      { dayIndex: 4, courseId: 'lunch-standing-10', title: 'Day 4 — Standing flow' },
      { dayIndex: 5, courseId: 'lunch-quick-8', title: 'Day 5 — Express standing' },
      { dayIndex: 6, courseId: 'energy-power-15', title: 'Day 6 — Power flow' },
      { dayIndex: 7, courseId: 'lunch-flow-15', title: 'Day 7 — Full mini-class' },
    ],
  },
  {
    id: 'sleep-7',
    name: 'Sleep Better',
    description: 'Seven evenings of breath, release, and restorative floor work.',
    totalDays: 7,
    days: [
      { dayIndex: 1, courseId: 'calm-breath-10', title: 'Day 1 — Breath & center' },
      { dayIndex: 2, courseId: 'calm-evening-12', title: 'Day 2 — Quiet close' },
      { dayIndex: 3, courseId: 'decompress-8', title: 'Day 3 — Quick rest' },
      { dayIndex: 4, courseId: 'stress-relief-15', title: 'Day 4 — Restorative' },
      { dayIndex: 5, courseId: 'sleep-evening-10', title: 'Day 5 — Evening stretch' },
      { dayIndex: 6, courseId: 'sleep-deep-15', title: 'Day 6 — Bedtime yoga' },
      { dayIndex: 7, courseId: 'evening-unwind', title: 'Day 7 — Deep unwind' },
    ],
  },
  {
    id: 'consistency-21',
    name: 'Build the Habit',
    description: 'Three weeks of full mini-classes — standing and floor.',
    totalDays: 21,
    days: [
      { dayIndex: 1, courseId: 'morning-flow', title: 'Day 1 — Center & standing' },
      { dayIndex: 2, courseId: 'lunch-standing-10', title: 'Day 2 — Standing' },
      { dayIndex: 3, courseId: 'calm-breath-10', title: 'Day 3 — Seated centering' },
      { dayIndex: 4, courseId: 'energy-quick-8', title: 'Day 4 — Quick standing' },
      { dayIndex: 5, courseId: 'spinal-express-8', title: 'Day 5 — Warm-up' },
      { dayIndex: 6, courseId: 'energy-sun-12', title: 'Day 6 — Sun flow' },
      { dayIndex: 7, courseId: 'decompress-8', title: 'Day 7 — Cool-down' },
      { dayIndex: 8, courseId: 'hip-lunch-12', title: 'Day 8 — Hips' },
      { dayIndex: 9, courseId: 'focus-balance-10', title: 'Day 9 — Balance' },
      { dayIndex: 10, courseId: 'lunch-flow-15', title: 'Day 10 — Full mini-class' },
      { dayIndex: 11, courseId: 'strength-express-10', title: 'Day 11 — Strength' },
      { dayIndex: 12, courseId: 'strength-core-15', title: 'Day 12 — Core' },
      { dayIndex: 13, courseId: 'hip-opener', title: 'Day 13 — Deep hips' },
      { dayIndex: 14, courseId: 'energy-power-15', title: 'Day 14 — Power flow' },
      { dayIndex: 15, courseId: 'stress-relief-15', title: 'Day 15 — Restorative' },
      { dayIndex: 16, courseId: 'spine-twist-12', title: 'Day 16 — Twists' },
      { dayIndex: 17, courseId: 'flexibility-focus-15', title: 'Day 17 — Flexibility' },
      { dayIndex: 18, courseId: 'travel-full-20', title: 'Day 18 — Travel class' },
      { dayIndex: 19, courseId: 'sleep-deep-15', title: 'Day 19 — Evening floor' },
      { dayIndex: 20, courseId: 'evening-unwind', title: 'Day 20 — Relax' },
      { dayIndex: 21, courseId: 'full-body-stretch', title: 'Day 21 — Complete class' },
    ],
  },
]

export function getProgramById(id: YogaProgramId): LocalProgramDefinition | undefined {
  return LOCAL_PROGRAMS.find((p) => p.id === id)
}

export function getProgramDayCourse(
  program: LocalProgramDefinition,
  dayIndex: number
): LocalProgramDay | undefined {
  return program.days.find((d) => d.dayIndex === dayIndex)
}

export function nextUnlockedProgramDay(
  program: LocalProgramDefinition,
  completedDays: string[]
): number {
  for (let i = 1; i <= program.totalDays; i++) {
    if (!completedDays.includes(String(i))) return i
  }
  return program.totalDays + 1
}

export function resolveProgramCourse(courseId: string): YogaCourse | undefined {
  return YOGA_COURSES_ALL.find((c) => c.id === courseId)
}
