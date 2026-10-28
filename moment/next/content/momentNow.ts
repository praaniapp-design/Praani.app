/** Moment Button: "I need a minute now". Four feelings, each a 45-90s reset we already have, all cached for offline. */
export interface MomentFeeling {
  id: string
  label: string
  hint: string
  trackId: string
}

export const MOMENT_QUICK_TRACK = 'just-need-a-reset'

export const MOMENT_FEELINGS: readonly MomentFeeling[] = [
  { id: 'overwhelmed', label: 'Too much', hint: 'Everything at once', trackId: 'too-much-to-do' },
  {
    id: 'anxious',
    label: 'Anxious',
    hint: 'Racing, tight chest',
    trackId: 'when-everything-feels-urgent',
  },
  { id: 'upset', label: 'Upset', hint: 'Someone got to me', trackId: 'before-you-reply' },
  { id: 'drained', label: 'Drained', hint: 'Nothing left', trackId: 'when-you-feel-drained' },
]

/** Every track the Moment Button can play; warmed into the offline cache on open. */
export const MOMENT_TRACK_IDS: string[] = [
  MOMENT_QUICK_TRACK,
  ...MOMENT_FEELINGS.map((f) => f.trackId),
]
