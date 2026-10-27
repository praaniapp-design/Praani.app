/**
 * Workday moments (docs/NICHE-POSITIONING-2026-10-15.md §4A.1): the person's situation, in their words,
 * mapped to one existing reset. Free resets are preferred so the label always plays; a locked one shows a lock.
 */
export interface WorkdayMoment {
  id: string
  label: string
  /** Reset that opens when the label is tapped. */
  trackId: string
}

export const WORKDAY_MOMENTS: readonly WorkdayMoment[] = [
  { id: 'before-meeting', label: 'Before a meeting', trackId: 'joining-in-a-minute' },
  { id: 'between-meetings', label: 'Between meetings', trackId: 'between-back-to-back-meetings' },
  { id: 'after-meeting', label: 'After a meeting', trackId: 'after-the-meeting-ends' },
  { id: 'after-hard-call', label: 'After a hard call', trackId: 'after-a-difficult-interaction' },
  { id: 'end-of-day', label: 'End of day', trackId: 'end-of-the-day-leave-work-where-it-is' },
  { id: 'commute', label: 'On the way home', trackId: 'on-the-way-home' },
]
