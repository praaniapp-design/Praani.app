/**
 * Desk practice shown on the Yoga hub (D1–D10).
 * These are chair and standing moves. They are not the dormant floor-pose office-chair courses.
 */

export const DESK_SESSION_COURSE_IDS = [
  'desk-neck',
  'desk-shoulders',
  'desk-wrists',
  'desk-spine',
  'desk-hips',
  'desk-eyes',
  'desk-stand',
  'desk-between',
  'desk-afterlunch',
  'desk-endofday',
] as const

export type DeskSessionCourseId = (typeof DESK_SESSION_COURSE_IDS)[number]

export const DESK_ATTENTION = [
  { id: 'neck', label: 'Neck', sessionId: 'desk-neck' },
  { id: 'shoulders', label: 'Shoulders', sessionId: 'desk-shoulders' },
  { id: 'wrists', label: 'Wrists', sessionId: 'desk-wrists' },
  { id: 'eyes', label: 'Eyes', sessionId: 'desk-eyes' },
  { id: 'back', label: 'Back', sessionId: 'desk-spine' },
  { id: 'hips', label: 'Hips', sessionId: 'desk-hips' },
  { id: 'stand', label: 'Stand', sessionId: 'desk-stand' },
] as const

export function isDeskSessionCourseId(id: string): id is DeskSessionCourseId {
  return (DESK_SESSION_COURSE_IDS as readonly string[]).includes(id)
}

/**
 * Home one-tap target. Prefer the time-matched hero when the person can start it.
 * Otherwise the next startable alternate, then any desk move, so a locked flagship
 * never blocks a chair session.
 */
export function sessionIdForOneTap(
  pick: { hero: { id: string }; alternates: { id: string }[] },
  canStart: (sessionId: string) => boolean
): string {
  if (canStart(pick.hero.id)) {
    return pick.hero.id
  }
  const alt = pick.alternates.find((s) => canStart(s.id))
  if (alt) {
    return alt.id
  }
  const desk = DESK_SESSION_COURSE_IDS.find((id) => canStart(id))
  return desk ?? pick.hero.id
}
