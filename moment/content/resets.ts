/**
 * Guided-reset routing data. Track rows come from tracks.generated.ts, which
 * scripts/build-resets.js writes from docs/track-intake-template.csv (the single source).
 * Adding a track = put the original in audio-source/resets/ + one CSV row + run the script.
 * See docs/ADD-A-TRACK.md. This file only holds chip copy and Explore group labels.
 */
import { TRACKS } from './tracks.generated'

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
  /** Title names a time of day ("Start Your Day…") — never offered outside time_blocks. */
  time_locked: boolean
  /** Offered after "About the same" — first not-done-today wins. */
  related: string[]
}

export const QUICK_RESET_ID = '60-second-reset'

export const RESETS: ResetTrack[] = TRACKS.map((t) => ({
  id: t.id,
  title: t.title,
  file: t.file,
  duration_sec: t.duration_sec,
  time_blocks: t.time_blocks,
  intents: t.intents,
  is_hero: t.is_hero,
  time_locked: t.time_locked,
  related: t.related,
}))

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

/** Explore group labels; membership + order come from the CSV (explore_group, explore_rank). */
const GROUP_META: { key: string; title: string; sub: string }[] = [
  { key: 'work', title: 'Work', sub: 'For the middle of it' },
  { key: 'mind', title: 'Mind', sub: 'When it gets heavy' },
  { key: 'life', title: 'Life', sub: 'Letting the day go' },
  { key: 'more', title: 'More resets', sub: 'Newly added' },
]
export const EXPLORE_GROUPS: { key: string; title: string; sub: string; ids: string[] }[] = GROUP_META.map((g) => ({
  ...g,
  ids: TRACKS.filter((t) => (GROUP_META.some((m) => m.key === t.explore_group) ? t.explore_group : 'more') === g.key)
    .sort((a, b) => a.explore_rank - b.explore_rank)
    .map((t) => t.id),
})).filter((g) => g.ids.length > 0)
