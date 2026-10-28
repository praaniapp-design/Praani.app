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
  | 'cant_sleep'
  | 'anxious'
  | 'angry'
  | 'burnt_out'
  | 'home_stress'
  | 'money_worry'

export interface ResetTrack {
  id: string
  title: string
  file: string
  duration_sec: number
  /** Blocks where this track is the hero or an alt (order = priority within block). */
  time_blocks: TimeBlock[]
  intents: IntentId[]
  /** Hero A for its first time_block. */
  is_hero: boolean
  /** Hero B for its first time_block — alternates with A by day of year. */
  hero_b: boolean
  /** Weekly window (e.g. sun17-mon11); empty = always available. */
  window: string
  /** YYYY-MM-DD the track was added (drives the "New" pill). */
  added: string
  /** Title names a time of day ("Start Your Day…") — never offered outside time_blocks. */
  time_locked: boolean
  /** Offered after "About the same" — first not-done-today wins. */
  related: string[]
}

/** Always-available quick reset on Moment and the honest fallback. */
export const QUICK_RESET_ID = 'just-need-a-reset'
/** Breath-led "A Short Reset" (was 60-Second Reset; audio runs 1:31) — stays in Explore; legacy listen ids map here. */
export const BREATHER_ID = '60-second-reset'
/** "New" pill lasts this long after `added`. */
export const NEW_DAYS = 14

export const RESETS: ResetTrack[] = TRACKS.map((t) => ({
  id: t.id,
  title: t.title,
  file: t.file,
  duration_sec: t.duration_sec,
  time_blocks: t.time_blocks,
  intents: t.intents,
  is_hero: t.is_hero,
  hero_b: t.hero_b,
  window: t.window,
  added: t.added,
  time_locked: t.time_locked,
  related: t.related,
}))

export const RESET_BY_ID: Record<string, ResetTrack> = Object.fromEntries(
  RESETS.map((r) => [r.id, r])
)

export interface IntentChip {
  id: IntentId
  label: string
  /** One specific line shown before play. */
  reply: string
}

/** Chip order = display order. Chips with no mapped track auto-hide. */
export const INTENT_CHIPS: IntentChip[] = [
  {
    id: 'too_much',
    label: 'Too much to do',
    reply: "Sounds like a lot is landing at once. Let's narrow it down.",
  },
  { id: 'big_meeting', label: 'Big meeting coming', reply: "Let's steady you before you walk in." },
  {
    id: 'someone_upset',
    label: 'Someone upset me',
    reply: "That's still with you. Let's give it somewhere to settle.",
  },
  { id: 'about_to_reply', label: 'About to reply', reply: 'One breath before you hit send.' },
  {
    id: 'worried_mistake',
    label: 'Worried about a mistake',
    reply: "Let's look at it with a steadier mind.",
  },
  {
    id: 'cant_start',
    label: "Can't get started",
    reply: "Starting is the hardest part. Let's make it smaller.",
  },
  {
    id: 'drained',
    label: 'Feeling drained',
    reply: "Running low. Let's refill a little before the next thing.",
  },
  { id: 'say_no', label: 'Need to say no', reply: "Let's find the words, kindly and clearly." },
  {
    id: 'cant_switch_off',
    label: "Can't switch off",
    reply: "Work's still running in your head. Let's set it down.",
  },
  {
    id: 'criticised',
    label: 'Got criticised',
    reply: "That stung. Let's find what's useful and leave the rest.",
  },
  {
    id: 'cant_focus',
    label: "Can't focus",
    reply: "Your attention keeps drifting. Let's bring it back to one thing.",
  },
  {
    id: 'self_doubt',
    label: 'Doubting myself',
    reply: "Doubt is loud right now. Let's look at what you actually know.",
  },
  {
    id: 'setback',
    label: 'Something went wrong',
    reply: "One result isn't the whole story. Let's take the lesson.",
  },
  {
    id: 'waiting',
    label: 'Waiting to hear back',
    reply: "It's out of your hands for now. Let's put the checking down.",
  },
  {
    id: 'decision',
    label: 'Tough decision',
    reply: "No option feels certain. Let's get clear on what matters most.",
  },
  {
    id: 'urgent',
    label: "Everything's urgent",
    reply: "When everything is urgent, nothing is. Let's find the first thing.",
  },
  {
    id: 'hard_conversation',
    label: 'Hard conversation ahead',
    reply: "Let's get clear on why you're having it before you walk in.",
  },
  {
    id: 'cant_sleep',
    label: "Can't sleep",
    reply: "Let's help your mind slow down for the night.",
  },
  {
    id: 'anxious',
    label: 'Anxious or panicky',
    reply: "Let's bring your body back to safe, one breath at a time.",
  },
  { id: 'angry', label: 'Angry', reply: "That heat is real. Let's cool it before you act on it." },
  {
    id: 'burnt_out',
    label: 'Burnt out',
    reply: "Running on empty. Let's be honest about it, gently.",
  },
  {
    id: 'home_stress',
    label: 'Home and family',
    reply: "Home is where it matters most. Let's settle you first.",
  },
  {
    id: 'money_worry',
    label: 'Money worry',
    reply: "Money worry spreads. Let's give it edges.",
  },
]

/** Newer tracks hidden from Explore and chips (2026-10-28 content-9): near-duplicates of a stronger track.
 * Audio stays so programs and saved links still play. Never put an original track here. */
export const RETIRED_IDS: ReadonlySet<string> = new Set([
  'when-they-havent-replied',
  'going-back-and-forth',
  'when-everyone-wants-it-now',
])
/** Explore groups that are not shelves (the 7-day course plays them in order). */
const COURSE_GROUPS = new Set(['start'])

/** Contextual chip order per time block — UI shows the first CHIPS_VISIBLE, rest behind "More". */
export const CHIPS_VISIBLE = 8
export const CHIP_PRIORITY: Record<TimeBlock, IntentId[]> = {
  morning: [
    'too_much',
    'cant_start',
    'big_meeting',
    'urgent',
    'cant_focus',
    'self_doubt',
    'hard_conversation',
    'decision',
  ],
  midday: [
    'urgent',
    'big_meeting',
    'cant_focus',
    'too_much',
    'hard_conversation',
    'about_to_reply',
    'someone_upset',
    'decision',
  ],
  afternoon: [
    'drained',
    'burnt_out',
    'cant_focus',
    'about_to_reply',
    'waiting',
    'urgent',
    'criticised',
    'someone_upset',
    'say_no',
  ],
  evening: [
    'cant_switch_off',
    'home_stress',
    'anxious',
    'someone_upset',
    'setback',
    'criticised',
    'say_no',
    'waiting',
    'worried_mistake',
    'decision',
  ],
  night: [
    'cant_sleep',
    'cant_switch_off',
    'anxious',
    'worried_mistake',
    'setback',
    'someone_upset',
    'self_doubt',
    'waiting',
    'decision',
    'criticised',
  ],
}

/** Explore shelves (docs/content-v2/PLAN.md §1(d)); keys stay work|mind|life, copy is how employees think.
 * Membership + order come from the CSV (explore_group, explore_rank). No "More resets" shelf: new tracks
 * sort into their shelf and carry a "New" pill for NEW_DAYS. */
const GROUP_META: { key: string; title: string; sub: string }[] = [
  { key: 'work', title: 'During the workday', sub: 'Meetings, messages, priorities, focus' },
  { key: 'mind', title: 'When it gets to you', sub: 'Criticism, doubt, setbacks, mistakes' },
  { key: 'life', title: 'Switching off', sub: 'End of day, nights, Monday' },
  { key: 'sleep', title: 'Sleep', sub: "Can't switch off, 3 a.m., rest" },
  { key: 'anxious', title: 'Anxious or panicky', sub: 'Racing heart, dread, health worry' },
  { key: 'angry', title: 'Anger', sub: 'About to snap, after a blow-up, traffic' },
  { key: 'burnout', title: 'Burnout', sub: 'Empty, numb, rest that does not rest' },
  { key: 'home', title: 'Home and family', sub: 'Arguments, parents, loneliness, guilt' },
  { key: 'money', title: 'Money worry', sub: 'Bills, comparing, a sudden expense' },
]
/** Rows per shelf on Explore home; the rest sit behind "See all". */
export const SHELF_ROWS = 5
export const EXPLORE_GROUPS: { key: string; title: string; sub: string; ids: string[] }[] =
  GROUP_META.map((g) => ({
    ...g,
    ids: TRACKS.filter(
      (t) =>
        !RETIRED_IDS.has(t.id) &&
        !COURSE_GROUPS.has(t.explore_group) &&
        (GROUP_META.some((m) => m.key === t.explore_group) ? t.explore_group : 'mind') === g.key
    )
      .sort((a, b) => a.explore_rank - b.explore_rank)
      .map((t) => t.id),
  })).filter((g) => g.ids.length > 0)

/** True for NEW_DAYS days from `added` (local date). */
export function isNew(t: Pick<ResetTrack, 'added'>, now: Date = new Date()): boolean {
  if (!t.added) {
    return false
  }
  const [y, m, d] = t.added.split('-').map(Number)
  const start = new Date(y, m - 1, d).getTime()
  const age = (now.getTime() - start) / 86400000
  return age >= 0 && age < NEW_DAYS
}
