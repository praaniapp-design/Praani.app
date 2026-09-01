import type { YogaPose } from '../data/yoga-data'
import type { ScheduledPose } from '../data/yoga-types'

/** Live cue during a pose — trainer voice, not just a timer. */
export function getSessionCoachingLine(
  schedItem: ScheduledPose | undefined,
  pose: YogaPose | null | undefined
): string {
  if (schedItem?.transition_note?.trim()) {
    return schedItem.transition_note.trim()
  }
  if (pose?.breath_cue === 'inhale') {
    return 'Inhale slowly through the nose.'
  }
  if (pose?.breath_cue === 'exhale') {
    return 'Exhale and soften the body.'
  }
  if (pose?.breath_cue === 'hold') {
    return 'Hold steady — breathe quietly.'
  }
  return 'Breathe slowly and naturally.'
}

export function truncatePoseBenefit(text: string, maxLen = 72): string {
  const t = text.trim()
  if (!t) {
    return ''
  }
  if (t.length <= maxLen) {
    return t
  }
  return `${t.slice(0, maxLen - 1).trim()}…`
}
