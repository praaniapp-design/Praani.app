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
  | 'criticised'
  | 'cant_focus'
  | 'self_doubt'
  | 'setback'
  | 'waiting'
  | 'decision'
  | 'urgent'
  | 'hard_conversation'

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
  { id: 'when-the-day-feels-heavy', title: 'When the Day Feels Heavy', file: 'when-the-day-feels-heavy.mp3', duration_sec: 55.2, time_blocks: ['afternoon'], intents: [], is_hero: true, related: ['when-you-feel-drained', 'when-you-cant-focus'] },
  { id: 'when-you-feel-drained', title: 'When You Feel Drained', file: 'when-you-feel-drained.mp3', duration_sec: 64.7, time_blocks: ['afternoon'], intents: ['drained'], is_hero: false, related: ['when-the-day-feels-heavy', '60-second-reset'] },
  { id: 'end-of-the-day-leave-work-where-it-is', title: 'End of the Day, Leave Work Where It Is', file: 'end-of-the-day-leave-work-where-it-is.mp3', duration_sec: 70.9, time_blocks: ['evening'], intents: ['cant_switch_off'], is_hero: true, related: ['the-day-is-over', 'after-a-difficult-interaction'] },
  { id: 'the-day-is-over', title: 'The Day Is Over', file: 'the-day-is-over.mp3', duration_sec: 71.5, time_blocks: ['night'], intents: ['cant_switch_off'], is_hero: true, related: ['when-youre-worried-about-a-mistake', '60-second-reset'] },
  { id: 'when-you-cant-start', title: "When You Can't Start", file: 'when-you-cant-start.mp3', duration_sec: 60.6, time_blocks: ['morning', 'afternoon'], intents: ['cant_start'], is_hero: false, related: ['too-much-to-do', '60-second-reset'] },
  { id: 'too-much-to-do', title: 'Too Much to Do', file: 'too-much-to-do.mp3', duration_sec: 71.1, time_blocks: ['morning', 'midday'], intents: ['too_much'], is_hero: false, related: ['when-you-cant-start', '60-second-reset'] },
  { id: 'before-an-important-meeting', title: 'Before an Important Meeting', file: 'before-an-important-meeting.mp3', duration_sec: 74.0, time_blocks: ['midday'], intents: ['big_meeting'], is_hero: false, related: ['60-second-reset', 'before-you-reply'] },
  { id: 'before-you-reply', title: 'Before You Reply', file: 'before-you-reply.mp3', duration_sec: 59.8, time_blocks: ['afternoon'], intents: ['about_to_reply'], is_hero: false, related: ['after-a-difficult-interaction', '60-second-reset'] },
  { id: 'after-a-difficult-interaction', title: 'After a Difficult Interaction', file: 'after-a-difficult-interaction.mp3', duration_sec: 86.5, time_blocks: ['evening'], intents: [], is_hero: false, related: ['when-someone-upset-you', 'before-you-reply'] },
  { id: 'saying-no-clearly', title: 'Saying No Clearly', file: 'saying-no-clearly.mp3', duration_sec: 69.6, time_blocks: ['evening'], intents: ['say_no'], is_hero: false, related: ['too-much-to-do', '60-second-reset'] },
  { id: 'when-youre-worried-about-a-mistake', title: "When You're Worried About a Mistake", file: 'when-youre-worried-about-a-mistake.mp3', duration_sec: 67.8, time_blocks: ['night'], intents: ['worried_mistake'], is_hero: false, related: ['the-day-is-over', '60-second-reset'] },
  { id: 'when-someone-upset-you', title: 'When Someone Upset You', file: 'when-someone-upset-you.mp3', duration_sec: 62.1, time_blocks: [], intents: ['someone_upset'], is_hero: false, related: ['after-a-difficult-interaction', 'before-you-reply'] },
  { id: 'when-you-feel-criticised', title: 'When You Feel Criticised', file: 'when-you-feel-criticised.mp3', duration_sec: 61.3, time_blocks: [], intents: ['criticised'], is_hero: false, related: ['when-you-doubt-yourself', 'before-you-reply'] },
  { id: 'when-you-cant-focus', title: "When You Can't Focus", file: 'when-you-cant-focus.mp3', duration_sec: 64.8, time_blocks: [], intents: ['cant_focus'], is_hero: false, related: ['when-everything-feels-urgent', 'when-you-cant-start'] },
  { id: 'when-you-doubt-yourself', title: 'When You Doubt Yourself', file: 'when-you-doubt-yourself.mp3', duration_sec: 70.1, time_blocks: [], intents: ['self_doubt'], is_hero: false, related: ['before-an-important-meeting', 'after-a-setback'] },
  { id: 'after-a-setback', title: 'After a Setback', file: 'after-a-setback.mp3', duration_sec: 61.4, time_blocks: [], intents: ['setback'], is_hero: false, related: ['when-youre-worried-about-a-mistake', 'when-you-doubt-yourself'] },
  { id: 'when-youre-waiting-for-an-answer', title: "When You're Waiting for an Answer", file: 'when-youre-waiting-for-an-answer.mp3', duration_sec: 59.9, time_blocks: [], intents: ['waiting'], is_hero: false, related: ['when-you-cant-focus', '60-second-reset'] },
  { id: 'before-a-difficult-conversation', title: 'Before a Difficult Conversation', file: 'before-a-difficult-conversation.mp3', duration_sec: 82.1, time_blocks: [], intents: ['hard_conversation'], is_hero: false, related: ['before-an-important-meeting', 'saying-no-clearly'] },
  { id: 'when-you-need-to-make-a-difficult-decision', title: 'When You Need to Make a Difficult Decision', file: 'when-you-need-to-make-a-difficult-decision.mp3', duration_sec: 73.0, time_blocks: [], intents: ['decision'], is_hero: false, related: ['when-everything-feels-urgent', '60-second-reset'] },
  { id: 'when-everything-feels-urgent', title: 'When Everything Feels Urgent', file: 'when-everything-feels-urgent.mp3', duration_sec: 64.9, time_blocks: [], intents: ['urgent'], is_hero: false, related: ['too-much-to-do', 'when-you-cant-focus'] },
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
  { id: 'criticised', label: 'Got criticised', reply: "That stung. Let's find what's useful and leave the rest." },
  { id: 'cant_focus', label: "Can't focus", reply: "Your attention keeps drifting. Let's bring it back to one thing." },
  { id: 'self_doubt', label: 'Doubting myself', reply: "Doubt is loud right now. Let's look at what you actually know." },
  { id: 'setback', label: 'Something went wrong', reply: "One result isn't the whole story. Let's take the lesson." },
  { id: 'waiting', label: 'Waiting to hear back', reply: "It's out of your hands for now. Let's put the checking down." },
  { id: 'decision', label: 'Tough decision', reply: "No option feels certain. Let's get clear on what matters most." },
  { id: 'urgent', label: "Everything's urgent", reply: "When everything is urgent, nothing is. Let's find the first thing." },
  { id: 'hard_conversation', label: 'Hard conversation ahead', reply: "Let's get clear on why you're having it before you walk in." },
]

/** Contextual chip order per time block — UI shows the first CHIPS_VISIBLE, rest behind "More". */
export const CHIPS_VISIBLE = 8
export const CHIP_PRIORITY: Record<TimeBlock, IntentId[]> = {
  morning: ['too_much', 'cant_start', 'big_meeting', 'urgent', 'cant_focus', 'self_doubt', 'hard_conversation', 'decision'],
  midday: ['urgent', 'big_meeting', 'cant_focus', 'too_much', 'hard_conversation', 'about_to_reply', 'someone_upset', 'decision'],
  afternoon: ['drained', 'cant_focus', 'about_to_reply', 'waiting', 'urgent', 'criticised', 'someone_upset', 'say_no'],
  evening: ['cant_switch_off', 'someone_upset', 'setback', 'criticised', 'say_no', 'waiting', 'worried_mistake', 'decision'],
  night: ['cant_switch_off', 'worried_mistake', 'setback', 'someone_upset', 'self_doubt', 'waiting', 'decision', 'criticised'],
}

/** Explore grouping. New tracks not listed here land in "More resets". */
export const EXPLORE_GROUPS: { key: string; title: string; sub: string; ids: string[] }[] = [
  { key: 'work', title: 'Work', sub: 'For the middle of it', ids: ['start-your-day-with-clarity', 'midday-reset-without-losing-momentum', 'too-much-to-do', 'when-everything-feels-urgent', 'when-you-cant-start', 'when-you-cant-focus', 'before-an-important-meeting', 'before-a-difficult-conversation', 'before-you-reply', 'saying-no-clearly', 'when-you-need-to-make-a-difficult-decision', 'when-youre-waiting-for-an-answer'] },
  { key: 'mind', title: 'Mind', sub: 'When it gets heavy', ids: ['60-second-reset', 'when-the-day-feels-heavy', 'when-you-feel-drained', 'when-someone-upset-you', 'after-a-difficult-interaction', 'when-you-feel-criticised', 'when-you-doubt-yourself', 'after-a-setback', 'when-youre-worried-about-a-mistake'] },
  { key: 'life', title: 'Life', sub: 'Letting the day go', ids: ['end-of-the-day-leave-work-where-it-is', 'the-day-is-over'] },
]
