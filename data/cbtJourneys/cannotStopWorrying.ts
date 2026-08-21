import type { CbtJourney } from './types'

/** Worry tree — solvable now vs park vs accept */
export const JOURNEY_CANNOT_STOP_WORRYING: CbtJourney = {
  id: 'cannot-stop-worrying',
  title: 'Can’t stop worrying',
  subtitle: 'Is this solvable now — or does it need a park / accept move?',
  domain: 'worry',
  sourceNote: 'Adapted from CBT worry decision tree (Wells / Borkovec tradition)',
  startNodeId: 'q1',
  nodes: [
    {
      id: 'q1',
      prompt: 'Is there a real problem underneath the worry?',
      options: [
        { id: 'yes', label: 'Yes — something concrete', next: 'q2' },
        { id: 'maybe', label: 'Maybe — it’s fuzzy', next: 'cards:name-the-worry+worry-park' },
        { id: 'no', label: 'No — it’s mostly “what if”', next: 'cards:what-if-cut+worry-park' },
      ],
    },
    {
      id: 'q2',
      prompt: 'Can you do something useful about it in the next 2 hours?',
      options: [
        { id: 'yes', label: 'Yes — I can act', next: 'cards:one-next-action' },
        {
          id: 'later',
          label: 'Yes, but not until later',
          next: 'cards:worry-park+one-next-action',
        },
        { id: 'no', label: 'No — it’s out of my hands', next: 'cards:accept-unknown+worry-park' },
      ],
    },
  ],
  cards: [
    {
      id: 'name-the-worry',
      kind: 'facts',
      title: 'Name the worry in one line',
      lead: 'Fuzzy worry grows. Named worry shrinks.',
      bullets: [
        'Write: “I’m worried that ___.”',
        'Circle: controllable / not controllable / unknown.',
        'If controllable → one action. If not → park or accept.',
      ],
    },
    {
      id: 'one-next-action',
      kind: 'plan',
      title: 'One next action',
      lead: 'Action ends the false urgency of worry.',
      bullets: [
        'Pick the smallest useful step (message, list, call, document).',
        'Do only that step — not the whole project.',
        'After it: stop and mark the worry “handled for now.”',
      ],
    },
    {
      id: 'worry-park',
      kind: 'park',
      title: 'Worry parking',
      lead: 'Give the worry a time slot so it stops owning the day.',
      bullets: [
        'Choose a 15-minute “worry window” later today.',
        'When it pops up early, say: “Parked until [time].”',
        'In the window: problem-solve or write — then close it.',
      ],
    },
    {
      id: 'what-if-cut',
      kind: 'reframe',
      title: 'Cut the “what if” chain',
      lead: 'Catastrophes love unfinished sentences.',
      bullets: [
        'Ask: “What is the most likely outcome — not the worst?”',
        'Ask: “If the worst happened, what would I actually do?”',
        'Stop at one answer. Do not stack new what-ifs.',
      ],
    },
    {
      id: 'accept-unknown',
      kind: 'reframe',
      title: 'Accept the unknown',
      lead: 'Some loops only close when you stop demanding certainty.',
      bullets: [
        'Name what you cannot know yet.',
        'Say: “I can handle not knowing this until [date/event].”',
        'Put attention on one thing you can control today.',
      ],
    },
  ],
}
