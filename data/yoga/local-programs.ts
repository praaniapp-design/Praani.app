import { YOGA_COURSES_ALL } from '../yoga-courses'
import type { YogaCourse } from '../yoga-types'

export type YogaProgramId = 'starter-5'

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

/**
 * First Steps — the only multi-day path on Yoga home.
 * Progresses breath → standing → hips → twists → evening rest.
 * All sessions exist in the studio library; durations are 10–12 min.
 */
export const LOCAL_PROGRAMS: LocalProgramDefinition[] = [
  {
    id: 'starter-5',
    name: 'First Steps',
    description:
      'Five gentle classes in order: learn to breathe, stand, open hips, twist, then rest.',
    totalDays: 5,
    days: [
      { dayIndex: 1, courseId: 'calm-breath-10', title: 'Day 1 — Breath & center' },
      { dayIndex: 2, courseId: 'lunch-standing-10', title: 'Day 2 — Standing flow' },
      { dayIndex: 3, courseId: 'hip-lunch-12', title: 'Day 3 — Open the hips' },
      { dayIndex: 4, courseId: 'spine-twist-12', title: 'Day 4 — Gentle twists' },
      { dayIndex: 5, courseId: 'evening-unwind', title: 'Day 5 — Evening unwind' },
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
    if (!completedDays.includes(String(i))) {
      return i
    }
  }
  return program.totalDays + 1
}

export function resolveProgramCourse(courseId: string): YogaCourse | undefined {
  return YOGA_COURSES_ALL.find((c) => c.id === courseId)
}

/** Average minutes for the habit program — used for honest UI copy. */
export function getProgramAverageMinutes(programId: YogaProgramId): number {
  const program = getProgramById(programId)
  if (!program) {
    return 10
  }
  let total = 0
  let count = 0
  for (const day of program.days) {
    const course = resolveProgramCourse(day.courseId)
    if (course) {
      total += course.duration_minutes
      count++
    }
  }
  return count > 0 ? Math.round(total / count) : 10
}
