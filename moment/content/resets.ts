/**
 * Guided-reset manifest — the single source of truth for reset audio routing.
 * Titles MUST match assets/audio/resets/manifest.json exactly (tested).
 * Adding a track = drop mp3 in assets/audio/resets/ + add one entry here (+ AUDIO line).
 */
export type TimeBlock = 'morning' | 'midday' | 'afternoon' | 'evening' | 'night'

export type IntentId =
  | 'too_much'
  | 'big_meeting'
  | 'someone_upset'
  | 'about_to_reply'
  | 'worried_mistake'
  | 'cant_start'
  | 'drained'
  | 'say_no'
  | 'cant_switch_off'

export interface ResetTrack {
  id: string
  title: string
  file: string
  duration_sec: number
  /** Blocks where this track is the hero or an alt (order = priority within block). */
  time_blocks: TimeBlock[]
  intents: IntentId[]
  /** Hero for its first time_block. */
  is_hero: boolean
  /** Offered after "About the same" — first not-done-today wins. */
  related: string[]
}

export const QUICK_RESET_ID = '60-second-reset'

export const RESETS: ResetTrack[] = [
  { id: 'start-your-day-with-clarity', title: 'Start Your Day With Clarity', file: 'start-your-day-with-clarity.mp3', duration_sec: 82.6, time_blocks: ['morning'], intents: [], is_hero: true, related: ['when-you-cant-start', 'too-much-to-do'] },
  { id: 'midday-reset-without-losing-momentum', title: 'Midday Reset Without Losing Momentum', file: 'midday-reset-without-losing-momentum.mp3', duration_sec: 74.2, time_blocks: ['midday'], intents: [], is_hero: true, related: ['too-much-to-do', 'when-you-feel-drained'] },
  { id: 'when-you-feel-drained', title: 'When You Feel Drained', file: 'when-you-feel-drained.mp3', duration_sec: 64.7, time_blocks: ['afternoon'], intents: ['drained'], is_hero: true, related: ['60-second-reset', 'when-you-cant-start'] },
  { id: 'end-of-the-day-leave-work-where-it-is', title: 'End of the Day, Leave Work Where It Is', file: 'end-of-the-day-leave-work-where-it-is.mp3', duration_sec: 70.9, time_blocks: ['evening'], intents: ['cant_switch_off'], is_hero: true, related: ['the-day-is-over', 'after-a-difficult-interaction'] },
  { id: 'the-day-is-over', title: 'The Day Is Over', file: 'the-day-is-over.mp3', duration_sec: 71.5, time_blocks: ['night'], intents: ['cant_switch_off'], is_hero: true, related: ['when-youre-worried-about-a-mistake', '60-second-reset'] },
  { id: 'when-you-cant-start', title: "When You Can't Start", file: 'when-you-cant-start.mp3', duration_sec: 60.6, time_blocks: ['morning', 'afternoon'], intents: ['cant_start'], is_hero: false, related: ['too-much-to-do', '60-second-reset'] },
  { id: 'too-much-to-do', title: 'Too Much to Do', file: 'too-much-to-do.mp3', duration_sec: 71.1, time_blocks: ['morning', 'midday'], intents: ['too_much'], is_hero: false, related: ['when-you-cant-start', '60-second-reset'] },
  { id: 'before-an-important-meeting', title: 'Before an Important Meeting', file: 'before-an-important-meeting.mp3', duration_sec: 74.0, time_blocks: ['midday'], intents: ['big_meeting'], is_hero: false, related: ['60-second-reset', 'before-you-reply'] },
  { id: 'before-you-reply', title: 'Before You Reply', file: 'before-you-reply.mp3', duration_sec: 59.8, time_blocks: ['afternoon'], intents: ['about_to_reply'], is_hero: false, related: ['after-a-difficult-interaction', '60-second-reset'] },
  { id: 'after-a-difficult-interaction', title: 'After a Difficult Interaction', file: 'after-a-difficult-interaction.mp3', duration_sec: 86.5, time_blocks: ['evening'], intents: ['someone_upset'], is_hero: false, related: ['before-you-reply', '60-second-reset'] },
  { id: 'saying-no-clearly', title: 'Saying No Clearly', file: 'saying-no-clearly.mp3', duration_sec: 69.6, time_blocks: ['evening'], intents: ['say_no'], is_hero: false, related: ['too-much-to-do', '60-second-reset'] },
  { id: 'when-youre-worried-about-a-mistake', title: "When You're Worried About a Mistake", file: 'when-youre-worried-about-a-mistake.mp3', duration_sec: 67.8, time_blocks: ['night'], intents: ['worried_mistake'], is_hero: false, related: ['the-day-is-over', '60-second-reset'] },
  { id: QUICK_RESET_ID, title: '60-Second Reset', file: '60-second-reset.mp3', duration_sec: 89.7, time_blocks: [], intents: [], is_hero: false, related: [] },
]

export const RESET_BY_ID: Record<string, ResetTrack> = Object.fromEntries(RESETS.map((r) => [r.id, r]))

export interface IntentChip {
  id: IntentId
  label: string
  /** One specific line shown before play. */
  reply: string
}

/** Chip order = display order. Chips with no mapped track auto-hide. */
export const INTENT_CHIPS: IntentChip[] = [
  { id: 'too_much', label: 'Too much to do', reply: "Sounds like a lot is landing at once. Let's narrow it down." },
  { id: 'big_meeting', label: 'Big meeting coming', reply: "Let's steady you before you walk in." },
  { id: 'someone_upset', label: 'Someone upset me', reply: "That's still with you. Let's give it somewhere to settle." },
  { id: 'about_to_reply', label: 'About to reply', reply: 'One breath before you hit send.' },
  { id: 'worried_mistake', label: 'Worried about a mistake', reply: "Let's look at it with a steadier mind." },
  { id: 'cant_start', label: "Can't get started", reply: "Starting is the hardest part. Let's make it smaller." },
  { id: 'drained', label: 'Feeling drained', reply: "Running low. Let's refill a little before the next thing." },
  { id: 'say_no', label: 'Need to say no', reply: "Let's find the words, kindly and clearly." },
  { id: 'cant_switch_off', label: "Can't switch off", reply: "Work's still running in your head. Let's set it down." },
]

/** Explore grouping. New tracks not listed here land in "More resets". */
export const EXPLORE_GROUPS: { key: string; title: string; sub: string; ids: string[] }[] = [
  { key: 'work', title: 'Work', sub: 'For the middle of it', ids: ['start-your-day-with-clarity', 'midday-reset-without-losing-momentum', 'too-much-to-do', 'when-you-cant-start', 'before-an-important-meeting', 'before-you-reply', 'saying-no-clearly'] },
  { key: 'mind', title: 'Mind', sub: 'When it gets heavy', ids: ['60-second-reset', 'when-you-feel-drained', 'after-a-difficult-interaction', 'when-youre-worried-about-a-mistake'] },
  { key: 'life', title: 'Life', sub: 'Letting the day go', ids: ['end-of-the-day-leave-work-where-it-is', 'the-day-is-over'] },
]
