export type EditorialCollectionId =
  | 'morning-energy'
  | 'midday-reset'
  | 'hips-lower-back'
  | 'de-stress-breath'
  | 'evening-wind-down'

export interface EditorialCollection {
  id: EditorialCollectionId
  title: string
  subtitle: string
  courseIds: string[]
  /** Course cover used as collection thumbnail on home grid */
  representativeCourseId: string
}

/** Curated packs shown on the yoga home screen. */
export const EDITORIAL_COLLECTIONS: EditorialCollection[] = [
  {
    id: 'morning-energy',
    title: 'Morning Energy',
    subtitle: 'Wake up standing flows',
    representativeCourseId: 'morning-flow',
    courseIds: [
      'morning-flow',
      'energy-quick-8',
      'energy-sun-12',
      'energy-power-15',
      'lunch-standing-10',
      'lunch-quick-8',
    ],
  },
  {
    id: 'midday-reset',
    title: 'Midday Reset',
    subtitle: 'Focus between meetings',
    representativeCourseId: 'focus-balance-10',
    courseIds: [
      'lunch-flow-15',
      'focus-center-8',
      'focus-balance-10',
      'spinal-express-8',
      'travel-standing-10',
      'desk-shoulders-15',
    ],
  },
  {
    id: 'hips-lower-back',
    title: 'Hips & Lower Back',
    subtitle: 'Floor work for sitters',
    representativeCourseId: 'hip-opener',
    courseIds: [
      'hip-lunch-12',
      'hip-opener',
      'hip-sitters-15',
      'spine-twist-12',
      'spine-desk-15',
      'travel-full-20',
    ],
  },
  {
    id: 'de-stress-breath',
    title: 'De-Stress & Breath',
    subtitle: 'Calm the nervous system',
    representativeCourseId: 'calm-breath-10',
    courseIds: [
      'calm-breath-10',
      'calm-evening-12',
      'stress-relief-15',
      'decompress-8',
      'decompress-12',
      'flexibility-focus-15',
    ],
  },
  {
    id: 'evening-wind-down',
    title: 'Evening Wind-Down',
    subtitle: 'Restorative close to the day',
    representativeCourseId: 'evening-unwind',
    courseIds: [
      'sleep-evening-10',
      'sleep-deep-15',
      'evening-unwind',
      'full-body-stretch',
      'strength-core-15',
    ],
  },
]

export function getEditorialCollection(id: string): EditorialCollection | undefined {
  return EDITORIAL_COLLECTIONS.find((c) => c.id === id)
}
