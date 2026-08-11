/** Curated browse packs — aligned to studio library (16 sessions). */
export type EditorialCollectionId =
  | 'start-here'
  | 'morning-energy'
  | 'short-sessions'
  | 'hips-lower-back'
  | 'de-stress-breath'
  | 'evening-wind-down'

export interface EditorialCollection {
  id: EditorialCollectionId
  title: string
  subtitle: string
  courseIds: string[]
  representativeCourseId: string
}

export const EDITORIAL_COLLECTIONS: EditorialCollection[] = [
  {
    id: 'start-here',
    title: 'Start Here',
    subtitle: 'Beginner morning flows at home',
    representativeCourseId: 'morning-flow',
    courseIds: ['morning-flow', 'energy-quick-8', 'lunch-standing-10', 'calm-breath-10'],
  },
  {
    id: 'morning-energy',
    title: 'Morning Energy',
    subtitle: 'Wake up standing flows',
    representativeCourseId: 'morning-flow',
    courseIds: ['morning-flow', 'energy-quick-8', 'energy-sun-12', 'lunch-standing-10'],
  },
  {
    id: 'short-sessions',
    title: 'Short Sessions',
    subtitle: '8–10 minutes when time is tight',
    representativeCourseId: 'energy-quick-8',
    courseIds: ['energy-quick-8', 'decompress-8', 'lunch-standing-10', 'sleep-evening-10'],
  },
  {
    id: 'hips-lower-back',
    title: 'Hips & Lower Back',
    subtitle: 'Gentle floor work at home',
    representativeCourseId: 'hip-lunch-12',
    courseIds: ['hip-lunch-12', 'hip-opener', 'spine-twist-12', 'full-body-stretch'],
  },
  {
    id: 'de-stress-breath',
    title: 'Calm & Release',
    subtitle: 'Settle the body and breath',
    representativeCourseId: 'calm-breath-10',
    courseIds: ['calm-breath-10', 'stress-relief-15', 'decompress-8'],
  },
  {
    id: 'evening-wind-down',
    title: 'Evening Wind-Down',
    subtitle: 'Restorative close to the day',
    representativeCourseId: 'evening-unwind',
    courseIds: ['evening-unwind', 'decompress-8', 'sleep-evening-10', 'stress-relief-15'],
  },
]

export function getEditorialCollection(id: string): EditorialCollection | undefined {
  return EDITORIAL_COLLECTIONS.find((c) => c.id === id)
}
