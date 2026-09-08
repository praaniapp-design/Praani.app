/**
 * Situation catalog. Each entry is an entry point, not a bespoke tree:
 * it names which question modules to ask and which cards are eligible.
 *
 * Adding a situation is a data edit, not an engineering task.
 */
import type { Situation } from './types'

/** Cards that suit most interpersonal knots. */
const PERSON_POOL = [
  'wait-before-reply',
  'slow-exhale',
  'ask-for-facts',
  'one-fix-today',
  'book-the-slot',
  'name-uncontrollable',
  'say-clarify',
  'say-own-it',
  'say-boundary',
  'say-repair',
  'say-no',
  'later-one-lesson',
  'later-move-body',
  'later-worry-window',
]

/** Cards for worry / uncertainty knots. */
const WORRY_POOL = [
  'slow-exhale',
  'ground-five',
  'book-the-slot',
  'write-then-close',
  'name-uncontrollable',
  'most-likely-not-worst',
  'smallest-step',
  'later-worry-window',
  'later-protect-sleep',
  'later-move-body',
]

/** Cards for the harsh inner voice. */
const SELF_POOL = [
  'fair-friend',
  'evidence-both-ways',
  'one-not-all',
  'slow-exhale',
  'ground-five',
  'name-uncontrollable',
  'later-tell-someone',
  'later-move-body',
  'later-protect-sleep',
]

/** Cards for stuckness and avoidance. */
const TASK_POOL = [
  'smallest-step',
  'one-fix-today',
  'pick-and-move',
  'book-the-slot',
  'fair-friend',
  'slow-exhale',
  'later-one-lesson',
  'later-move-body',
]

export const SITUATIONS: Situation[] = [
  // ── Work ──────────────────────────────────────────────────────────────────
  {
    id: 'hard-feedback',
    title: 'Hard feedback',
    domain: 'work',
    questions: ['q-intensity', 'q-person-need'],
    cardPool: PERSON_POOL,
    boost: { 'say-clarify': 20, 'one-fix-today': 15 },
  },
  {
    id: 'coworker-conflict',
    title: 'Coworker friction',
    domain: 'work',
    questions: ['q-intensity', 'q-person-need'],
    cardPool: PERSON_POOL,
    boost: { 'say-boundary': 20, 'wait-before-reply': 10 },
  },
  {
    id: 'too-much-work',
    title: 'Too much on',
    domain: 'work',
    questions: ['q-intensity', 'q-timing'],
    cardPool: [...TASK_POOL, 'say-no', 'say-boundary', 'name-uncontrollable'],
    boost: { 'say-no': 25, 'pick-and-move': 15 },
  },
  {
    id: 'made-a-mistake',
    title: 'I made a mistake',
    domain: 'work',
    questions: ['q-intensity', 'q-control'],
    cardPool: [...PERSON_POOL, 'one-not-all', 'fair-friend'],
    boost: { 'say-own-it': 25, 'one-fix-today': 20 },
  },
  {
    id: 'job-insecurity',
    title: 'Worried about my job',
    domain: 'work',
    questions: ['q-real-problem', 'q-control'],
    cardPool: WORRY_POOL,
    boost: { 'most-likely-not-worst': 20, 'name-uncontrollable': 15 },
  },
  {
    id: 'performance-nerves',
    title: 'Big thing coming up',
    domain: 'work',
    questions: ['q-intensity', 'q-blocker'],
    cardPool: [...TASK_POOL, 'ground-five', 'evidence-both-ways'],
    boost: { 'smallest-step': 20, 'ground-five': 15 },
  },

  // ── Worry ─────────────────────────────────────────────────────────────────
  {
    id: 'cant-stop-worrying',
    title: 'Cannot stop worrying',
    domain: 'worry',
    questions: ['q-real-problem', 'q-control'],
    cardPool: WORRY_POOL,
    boost: { 'book-the-slot': 15, 'most-likely-not-worst': 15 },
  },
  {
    id: 'health-worry',
    title: 'Worried about health',
    domain: 'worry',
    // Gate first: medical safety before generic worry cards.
    questions: ['q-health-gate', 'q-control'],
    cardPool: WORRY_POOL,
    boost: { 'most-likely-not-worst': 20, 'book-the-slot': 15 },
  },
  {
    id: 'money-stress',
    title: 'Money stress',
    domain: 'worry',
    questions: ['q-real-problem', 'q-control'],
    cardPool: [...WORRY_POOL, 'smallest-step', 'pick-and-move'],
    boost: { 'smallest-step': 20, 'name-uncontrollable': 10 },
  },
  {
    id: 'mind-racing-night',
    title: 'Mind racing at night',
    domain: 'worry',
    questions: ['q-sleep'],
    cardPool: [...WORRY_POOL, 'fair-friend', 'one-not-all'],
    boost: { 'later-protect-sleep': 30, 'write-then-close': 25 },
  },

  // ── People ────────────────────────────────────────────────────────────────
  {
    id: 'argument-partner',
    title: 'Argument at home',
    domain: 'people',
    questions: ['q-intensity', 'q-person-need'],
    cardPool: PERSON_POOL,
    boost: { 'say-repair': 25, 'wait-before-reply': 15 },
  },
  {
    id: 'family-pressure',
    title: 'Family pressure',
    domain: 'people',
    questions: ['q-intensity', 'q-person-need'],
    cardPool: PERSON_POOL,
    boost: { 'say-boundary': 25, 'name-uncontrollable': 15 },
  },
  {
    id: 'crossed-a-line',
    title: 'Someone crossed a line',
    domain: 'people',
    questions: ['q-intensity', 'q-person-need'],
    cardPool: PERSON_POOL,
    boost: { 'say-boundary': 30, 'wait-before-reply': 15 },
  },
  {
    id: 'feeling-left-out',
    title: 'Feeling left out',
    domain: 'people',
    questions: ['q-intensity', 'q-self-voice'],
    cardPool: [...SELF_POOL, 'ask-for-facts', 'later-tell-someone'],
    boost: { 'evidence-both-ways': 20, 'later-tell-someone': 20 },
  },
  {
    id: 'need-to-say-no',
    title: 'I need to say no',
    domain: 'people',
    questions: ['q-intensity', 'q-timing'],
    cardPool: PERSON_POOL,
    boost: { 'say-no': 35, 'say-boundary': 20 },
  },

  // ── Self ──────────────────────────────────────────────────────────────────
  {
    id: 'hard-on-myself',
    title: 'Hard on myself',
    domain: 'self',
    questions: ['q-self-voice', 'q-intensity'],
    cardPool: SELF_POOL,
    boost: { 'fair-friend': 25, 'evidence-both-ways': 15 },
  },
  {
    id: 'comparing-myself',
    title: 'Comparing myself',
    domain: 'self',
    questions: ['q-self-voice', 'q-intensity'],
    cardPool: SELF_POOL,
    boost: { 'name-uncontrollable': 20, 'one-not-all': 15 },
  },
  {
    id: 'feel-like-fraud',
    title: 'Feel like a fraud',
    domain: 'self',
    questions: ['q-self-voice', 'q-intensity'],
    cardPool: SELF_POOL,
    boost: { 'evidence-both-ways': 30, 'fair-friend': 15 },
  },
  {
    id: 'flat-no-motivation',
    title: 'Flat and unmotivated',
    domain: 'self',
    questions: ['q-blocker', 'q-intensity'],
    cardPool: [...TASK_POOL, ...SELF_POOL],
    boost: { 'smallest-step': 25, 'later-move-body': 20 },
  },

  // ── Stuck ─────────────────────────────────────────────────────────────────
  {
    id: 'putting-it-off',
    title: 'Putting it off',
    domain: 'action',
    questions: ['q-blocker', 'q-timing'],
    cardPool: TASK_POOL,
    boost: { 'smallest-step': 30, 'fair-friend': 10 },
  },
  {
    id: 'too-many-decisions',
    title: 'Cannot decide',
    domain: 'action',
    questions: ['q-timing', 'q-intensity'],
    cardPool: [...TASK_POOL, 'write-then-close'],
    boost: { 'pick-and-move': 35 },
  },
  {
    id: 'cannot-start',
    title: 'Cannot get started',
    domain: 'action',
    questions: ['q-blocker', 'q-intensity'],
    cardPool: TASK_POOL,
    boost: { 'smallest-step': 30 },
  },

  // ── Right now ─────────────────────────────────────────────────────────────
  {
    id: 'panicky-now',
    title: 'Panicky right now',
    domain: 'body',
    questions: ['q-acute'],
    cardPool: [
      'ground-five',
      'slow-exhale',
      'wait-before-reply',
      'later-move-body',
      'later-protect-sleep',
    ],
    boost: { 'ground-five': 40, 'slow-exhale': 30 },
  },
  {
    id: 'angry-now',
    title: 'Angry right now',
    domain: 'body',
    questions: ['q-acute'],
    cardPool: [
      'wait-before-reply',
      'slow-exhale',
      'say-boundary',
      'later-move-body',
      'name-uncontrollable',
    ],
    boost: { 'wait-before-reply': 40, 'slow-exhale': 25 },
  },
]

const BY_ID = new Map(SITUATIONS.map((s) => [s.id, s]))

export function getSituation(id: string): Situation | undefined {
  return BY_ID.get(id)
}
