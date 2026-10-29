import { STUDIO_SESSION_IDS, getStudioSession } from './studio-library'

/** Silent yoga browse. Existing studio classes only. Not the voiced Stretch set. */
export type YogaSilentCategory = {
  id: string
  label: string
  line: string
  courseIds: readonly string[]
}

export const YOGA_SILENT_CATEGORIES: readonly YogaSilentCategory[] = [
  {
    id: 'morning-wake',
    label: 'Morning wake',
    line: 'A short start to the day.',
    courseIds: ['morning-flow', 'energy-quick-8'],
  },
  {
    id: 'desk-chair',
    label: 'Desk and chair',
    line: 'Standing and easy classes you can do near a desk.',
    courseIds: ['lunch-standing-10', 'easy-stretch-10'],
  },
  {
    id: 'neck-shoulders',
    label: 'Neck and shoulders',
    line: 'Twists and a short rest for the upper body.',
    courseIds: ['spine-twist-12', 'decompress-8'],
  },
  {
    id: 'hips-back',
    label: 'Hips and lower back',
    line: 'Hips, twists, and a full-body stretch.',
    courseIds: ['hip-lunch-12', 'hip-opener', 'full-body-stretch'],
  },
  {
    id: 'energy-stand',
    label: 'Energy stand',
    line: 'Standing poses when you want to move.',
    courseIds: ['energy-sun-12', 'focus-balance-10', 'lunch-flow-15'],
  },
  {
    id: 'evening-unwind',
    label: 'Evening unwind',
    line: 'Slow floor work after the day.',
    courseIds: ['evening-unwind', 'stress-relief-15'],
  },
  {
    id: 'night-restore',
    label: 'Night restore',
    line: 'A quiet class before sleep.',
    courseIds: ['sleep-evening-10'],
  },
  {
    id: 'beginner-path',
    label: 'Beginner path',
    line: 'Four classes, from morning to evening.',
    courseIds: ['morning-flow', 'easy-stretch-10', 'calm-breath-10', 'evening-unwind'],
  },
] as const

export function yogaSilentCategory(id: string): YogaSilentCategory | undefined {
  return YOGA_SILENT_CATEGORIES.find((c) => c.id === id)
}

export function yogaSilentCourses(category: YogaSilentCategory) {
  return category.courseIds
    .map((id) => getStudioSession(id))
    .filter((c): c is NonNullable<typeof c> => c != null)
}

export function yogaSilentCourseIds(): string[] {
  return [...new Set(YOGA_SILENT_CATEGORIES.flatMap((c) => [...c.courseIds]))]
}

export function yogaSilentUsesStudioOnly(): boolean {
  const known = new Set(STUDIO_SESSION_IDS)
  return yogaSilentCourseIds().every((id) => known.has(id))
}
