import type { CbtJourney } from './types'

/** Harsh self-talk after a mistake — cognitive restructuring */
export const JOURNEY_HARSH_SELF_TALK: CbtJourney = {
  id: 'harsh-self-talk',
  title: 'Being hard on myself',
  subtitle: 'Catch the attack line — swap it for a fair one',
  domain: 'self',
  sourceNote: 'Adapted from CBT cognitive restructuring / self-compassion skills framing',
  startNodeId: 'q1',
  nodes: [
    {
      id: 'q1',
      prompt: 'What kicked off the harsh voice?',
      options: [
        { id: 'mistake', label: 'I made a mistake', next: 'q2' },
        {
          id: 'compare',
          label: 'I compared myself to someone',
          next: 'cards:comparison-cut+fair-friend',
        },
        {
          id: 'general',
          label: 'No clear trigger — it’s just loud',
          next: 'cards:name-the-attack+fair-friend',
        },
      ],
    },
    {
      id: 'q2',
      prompt: 'What is the harsh voice saying, mostly?',
      options: [
        { id: 'always', label: '“I always mess up”', next: 'cards:all-or-nothing+repair-one' },
        { id: 'worth', label: '“I’m not good enough”', next: 'cards:worth-vs-work+fair-friend' },
        {
          id: 'future',
          label: '“This ruins everything”',
          next: 'cards:catastrophe-cut+repair-one',
        },
      ],
    },
  ],
  cards: [
    {
      id: 'name-the-attack',
      kind: 'facts',
      title: 'Name the attack line',
      lead: 'You can’t change a thought you won’t quote.',
      bullets: [
        'Write the exact sentence your mind is using.',
        'Label it: attack / fear / old habit.',
        'You don’t have to believe it to write it down.',
      ],
    },
    {
      id: 'all-or-nothing',
      kind: 'reframe',
      title: 'Break “always / never”',
      lead: 'Absolute words are usually false.',
      bullets: [
        'Find one time you handled something well.',
        'Replace “always” with “this time” or “sometimes.”',
        'Ask: “What would a fair coach say about this one event?”',
      ],
    },
    {
      id: 'worth-vs-work',
      kind: 'reframe',
      title: 'Worth vs work quality',
      lead: 'A weak deliverable is not a weak human.',
      bullets: [
        'Separate: “This output needs work” from “I am a failure.”',
        'Rate the work 0–10 — not your worth.',
        'Choose one improvement — leave identity out of it.',
      ],
    },
    {
      id: 'catastrophe-cut',
      kind: 'reframe',
      title: 'Cut the catastrophe',
      lead: 'One setback is rarely the whole story.',
      bullets: [
        'What is still okay / unchanged after this?',
        'What is the next recoverable step?',
        'Who would you still trust if they made this same mistake?',
      ],
    },
    {
      id: 'fair-friend',
      kind: 'script',
      title: 'Fair-friend script',
      lead: 'Talk to yourself the way you’d talk to someone you respect.',
      bullets: [
        '“That was hard — and you can fix the next piece.”',
        '“You’re allowed to be imperfect and still keep going.”',
        '“One mistake is information, not a final grade.”',
      ],
    },
    {
      id: 'repair-one',
      kind: 'plan',
      title: 'Repair one thing',
      lead: 'Action quiets self-attack better than arguing with it.',
      bullets: [
        'Pick one concrete repair (message, edit, apology, redo).',
        'Do only that — then stop self-prosecution for today.',
        'If nothing is repairable: write the lesson and close the case.',
      ],
    },
    {
      id: 'comparison-cut',
      kind: 'reframe',
      title: 'Cut the comparison',
      lead: 'You’re comparing your behind-the-scenes to their highlight.',
      bullets: [
        'Name what you’re comparing (role, stage, resources).',
        'Ask: “What is my next yardstick — not theirs?”',
        'Return to one personal metric you control this week.',
      ],
    },
  ],
}
