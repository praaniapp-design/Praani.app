import type { CbtJourney } from './types'

/** Procrastination / avoidance — implementation intentions + BA step */
export const JOURNEY_PUTTING_OFF: CbtJourney = {
  id: 'putting-things-off',
  title: 'Putting something off',
  subtitle: 'Find the real blocker — then start with a tiny unlocked step',
  domain: 'avoid',
  sourceNote:
    'Adapted from CBT procrastination + behavioral activation + implementation intentions',
  startNodeId: 'q1',
  nodes: [
    {
      id: 'q1',
      prompt: 'What’s mainly stopping you?',
      options: [
        {
          id: 'hard',
          label: 'It feels too big / unclear',
          next: 'cards:shrink-task+two-minute-start',
        },
        { id: 'feel', label: 'I feel bad when I think about it', next: 'q2_feel' },
        { id: 'perf', label: 'It has to be perfect', next: 'cards:good-enough+two-minute-start' },
      ],
    },
    {
      id: 'q2_feel',
      prompt: 'Which feeling shows up first?',
      options: [
        {
          id: 'anxiety',
          label: 'Anxiety / dread',
          next: 'cards:emotion-first-then-start+two-minute-start',
        },
        { id: 'boredom', label: 'Boredom / “meh”', next: 'cards:temptation-pair+two-minute-start' },
        { id: 'shame', label: 'Shame I’m already late', next: 'cards:late-reset+two-minute-start' },
      ],
    },
  ],
  cards: [
    {
      id: 'shrink-task',
      kind: 'plan',
      title: 'Shrink the task',
      lead: 'Big tasks freeze people. Tiny ones move.',
      bullets: [
        'Write the outcome in one sentence.',
        'List only the first 3 steps — stop there.',
        'Schedule step 1 only (not the whole project).',
      ],
    },
    {
      id: 'two-minute-start',
      kind: 'plan',
      title: 'Two-minute start rule',
      lead: 'Starting is the skill. Finishing comes later.',
      bullets: [
        'Set a timer for 2 minutes and open the task.',
        'You may stop after 2 — most people continue.',
        'If you stop: you still win. Restart with another 2.',
      ],
    },
    {
      id: 'good-enough',
      kind: 'reframe',
      title: 'Good-enough standard',
      lead: 'Perfection is often avoidance in a suit.',
      bullets: [
        'Define “good enough” for this draft in one line.',
        'Ship that version — improve after feedback.',
        'Ban rewriting the same paragraph more than twice today.',
      ],
    },
    {
      id: 'emotion-first-then-start',
      kind: 'plan',
      title: 'Feel it — then start anyway',
      lead: 'Waiting to “feel ready” keeps the delay alive.',
      bullets: [
        'Name the feeling in one word.',
        'Say: “I can feel this and open the file anyway.”',
        'Do the two-minute start immediately after.',
      ],
    },
    {
      id: 'temptation-pair',
      kind: 'plan',
      title: 'Pair it with something nicer',
      lead: 'Make the start less empty.',
      bullets: [
        'Only allow a favorite drink / playlist while doing step 1.',
        'Keep the reward tied to starting — not to finishing everything.',
        'Stop when the paired reward ends if you need a clean exit.',
      ],
    },
    {
      id: 'late-reset',
      kind: 'reframe',
      title: 'Late ≠ lost',
      lead: 'Shame about being late creates more lateness.',
      bullets: [
        'Drop the story “I’ve ruined it.”',
        'Send a short update if someone is waiting.',
        'Restart with the smallest visible progress.',
      ],
    },
  ],
}
