import { YOGA_COURSES_ALL } from '../yoga-courses'
import type { YogaCourse } from '../yoga-types'

export interface LocalProgramDay {
  dayIndex: number
  courseId: string
  title: string
}

export interface LocalProgramDefinition {
  id: 'starter-5' | 'consistency-21'
  name: string
  description: string
  totalDays: number
  days: LocalProgramDay[]
}

/** Multi-day class tracks — standing → floor progression. */
export const LOCAL_PROGRAMS: LocalProgramDefinition[] = [
  {
    id: 'starter-5',
    name: '5-day class starter',
    description: 'Learn a real class arc: center, standing, floor, savasana.',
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
    id: 'consistency-21',
    name: '21-day yoga habit',
    description: 'Three weeks of full mini-classes — mostly standing and floor.',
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

export function getProgramById(
  id: 'starter-5' | 'consistency-21'
): LocalProgramDefinition | undefined {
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
