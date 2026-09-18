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
    cardPool: [...PERSON_POOL, 'lead-feedback'],
    lead: 'lead-feedback',
    boost: { 'lead-feedback': 40, 'say-clarify': 20, 'one-fix-today': 10 },
  },
  {
    id: 'coworker-conflict',
    title: 'Coworker friction',
    domain: 'work',
    questions: ['q-intensity', 'q-person-need'],
    cardPool: [...PERSON_POOL, 'lead-coworker'],
    lead: 'lead-coworker',
    boost: { 'lead-coworker': 40, 'say-boundary': 20, 'wait-before-reply': 10 },
  },
  {
    id: 'too-much-work',
    title: 'Too much on',
    domain: 'work',
    questions: ['q-intensity', 'q-timing'],
    cardPool: [...TASK_POOL, 'say-no', 'say-boundary', 'name-uncontrollable', 'lead-too-much'],
    lead: 'lead-too-much',
    boost: { 'lead-too-much': 40, 'say-no': 20, 'pick-and-move': 10 },
  },
  {
    id: 'made-a-mistake',
    title: 'I made a mistake',
    domain: 'work',
    questions: ['q-intensity', 'q-control'],
    cardPool: [...PERSON_POOL, 'one-not-all', 'fair-friend', 'lead-mistake'],
    lead: 'lead-mistake',
    boost: { 'lead-mistake': 40, 'say-own-it': 20, 'one-fix-today': 10 },
  },
  {
    id: 'job-insecurity',
    title: 'Worried about my job',
    domain: 'work',
    questions: ['q-real-problem', 'q-control'],
    cardPool: [...WORRY_POOL, 'lead-job'],
    lead: 'lead-job',
    boost: { 'lead-job': 40, 'most-likely-not-worst': 15, 'name-uncontrollable': 10 },
  },
  {
    id: 'performance-nerves',
    title: 'Something big coming',
    domain: 'work',
    questions: ['q-intensity', 'q-blocker'],
    cardPool: [...TASK_POOL, 'ground-five', 'evidence-both-ways', 'lead-performance'],
    lead: 'lead-performance',
    boost: { 'lead-performance': 40, 'smallest-step': 15, 'ground-five': 15 },
  },

  // ── Worry ─────────────────────────────────────────────────────────────────
  {
    id: 'cant-stop-worrying',
    title: 'Cannot stop worrying',
    domain: 'worry',
    questions: ['q-real-problem', 'q-control'],
    cardPool: [...WORRY_POOL, 'lead-worry'],
    lead: 'lead-worry',
    boost: { 'lead-worry': 40, 'book-the-slot': 15, 'most-likely-not-worst': 15 },
  },
  {
    id: 'health-worry',
    title: 'Worried about health',
    domain: 'worry',
    questions: ['q-health-gate', 'q-control'],
    cardPool: [...WORRY_POOL, 'lead-health'],
    lead: 'lead-health',
    boost: { 'lead-health': 40, 'most-likely-not-worst': 15, 'book-the-slot': 10 },
  },
  {
    id: 'money-stress',
    title: 'Money stress',
    domain: 'worry',
    questions: ['q-real-problem', 'q-control'],
    cardPool: [...WORRY_POOL, 'smallest-step', 'pick-and-move', 'lead-money'],
    lead: 'lead-money',
    boost: { 'lead-money': 40, 'smallest-step': 15 },
  },
  {
    id: 'mind-racing-night',
    title: 'Mind racing at night',
    domain: 'worry',
    questions: ['q-sleep'],
    cardPool: [...WORRY_POOL, 'fair-friend', 'one-not-all', 'lead-night'],
    lead: 'lead-night',
    boost: { 'lead-night': 50, 'later-protect-sleep': 30, 'write-then-close': 20 },
  },

  // ── People ────────────────────────────────────────────────────────────────
  {
    id: 'argument-partner',
    title: 'Argument at home',
    domain: 'people',
    questions: ['q-intensity', 'q-person-need'],
    cardPool: [...PERSON_POOL, 'lead-argument'],
    lead: 'lead-argument',
    boost: { 'lead-argument': 40, 'say-repair': 20, 'wait-before-reply': 15 },
  },
  {
    id: 'family-pressure',
    title: 'Family pressure',
    domain: 'people',
    questions: ['q-intensity', 'q-person-need'],
    cardPool: [...PERSON_POOL, 'lead-family'],
    lead: 'lead-family',
    boost: { 'lead-family': 40, 'say-boundary': 20, 'name-uncontrollable': 10 },
  },
  {
    id: 'crossed-a-line',
    title: 'Someone crossed a line',
    domain: 'people',
    questions: ['q-intensity', 'q-person-need'],
    cardPool: [...PERSON_POOL, 'lead-line-crossed'],
    lead: 'lead-line-crossed',
    boost: { 'lead-line-crossed': 40, 'say-boundary': 25, 'wait-before-reply': 15 },
  },
  {
    id: 'feeling-left-out',
    title: 'Feeling left out',
    domain: 'people',
    questions: ['q-intensity', 'q-self-voice'],
    cardPool: [...SELF_POOL, 'ask-for-facts', 'later-tell-someone', 'lead-left-out'],
    lead: 'lead-left-out',
    boost: { 'lead-left-out': 40, 'evidence-both-ways': 15, 'later-tell-someone': 15 },
  },
  {
    id: 'need-to-say-no',
    title: 'I need to say no',
    domain: 'people',
    questions: ['q-intensity', 'q-timing'],
    cardPool: [...PERSON_POOL, 'lead-say-no'],
    lead: 'lead-say-no',
    boost: { 'lead-say-no': 45, 'say-no': 30, 'say-boundary': 15 },
  },

  // ── Self ──────────────────────────────────────────────────────────────────
  {
    id: 'hard-on-myself',
    title: 'Hard on myself',
    domain: 'self',
    questions: ['q-self-voice', 'q-intensity'],
    cardPool: [...SELF_POOL, 'lead-hard-self'],
    lead: 'lead-hard-self',
    boost: { 'lead-hard-self': 40, 'fair-friend': 20, 'evidence-both-ways': 10 },
  },
  {
    id: 'comparing-myself',
    title: 'Comparing myself',
    domain: 'self',
    questions: ['q-self-voice', 'q-intensity'],
    cardPool: [...SELF_POOL, 'lead-compare'],
    lead: 'lead-compare',
    boost: { 'lead-compare': 40, 'name-uncontrollable': 15, 'one-not-all': 10 },
  },
  {
    id: 'feel-like-fraud',
    title: 'Feel like a fraud',
    domain: 'self',
    questions: ['q-self-voice', 'q-intensity'],
    cardPool: [...SELF_POOL, 'lead-fraud'],
    lead: 'lead-fraud',
    boost: { 'lead-fraud': 40, 'evidence-both-ways': 20, 'fair-friend': 10 },
  },
  {
    id: 'flat-no-motivation',
    title: 'Flat and unmotivated',
    domain: 'self',
    questions: ['q-blocker', 'q-intensity'],
    cardPool: [...TASK_POOL, ...SELF_POOL, 'lead-flat'],
    lead: 'lead-flat',
    boost: { 'lead-flat': 40, 'smallest-step': 20, 'later-move-body': 15 },
  },

  // ── Stuck ─────────────────────────────────────────────────────────────────
  {
    id: 'putting-it-off',
    title: 'Putting it off',
    domain: 'action',
    questions: ['q-blocker', 'q-timing'],
    cardPool: [
      'smallest-step',
      'pick-and-move',
      'book-the-slot',
      'fair-friend',
      'slow-exhale',
      'later-one-lesson',
      'later-move-body',
      'lead-put-off',
    ],
    lead: 'lead-put-off',
    boost: { 'lead-put-off': 45, 'smallest-step': 20, 'fair-friend': 10 },
  },
  {
    id: 'too-many-decisions',
    title: 'Cannot decide',
    domain: 'action',
    questions: ['q-timing', 'q-intensity'],
    cardPool: [...TASK_POOL, 'write-then-close', 'lead-decide'],
    lead: 'lead-decide',
    boost: { 'lead-decide': 45, 'pick-and-move': 20 },
  },
  {
    id: 'cannot-start',
    title: 'Cannot get started',
    domain: 'action',
    questions: ['q-blocker', 'q-intensity'],
    cardPool: [
      'smallest-step',
      'pick-and-move',
      'book-the-slot',
      'fair-friend',
      'slow-exhale',
      'later-one-lesson',
      'later-move-body',
      'lead-cannot-start',
    ],
    lead: 'lead-cannot-start',
    boost: { 'lead-cannot-start': 45, 'smallest-step': 20 },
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
    lead: 'ground-five',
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
    lead: 'wait-before-reply',
    boost: { 'wait-before-reply': 40, 'slow-exhale': 25 },
  },
]

const BY_ID = new Map(SITUATIONS.map((s) => [s.id, s]))

export function getSituation(id: string): Situation | undefined {
  return BY_ID.get(id)
}
