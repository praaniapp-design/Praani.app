import type { CbtJourney } from './types'

/** Workplace criticism — PST + check-the-facts + assertiveness scripts */
export const JOURNEY_BOSS_SCOLDED: CbtJourney = {
  id: 'boss-scolded',
  title: 'Boss gave hard feedback',
  subtitle: 'Sort fact from story — then pick one clear next move',
  domain: 'work',
  sourceNote: 'Adapted from CBT check-the-facts + Problem-Solving Therapy + DBT DEAR MAN structure',
  startNodeId: 'q1',
  nodes: [
    {
      id: 'q1',
      prompt: 'What was the feedback mainly about?',
      hint: 'Pick the closest match — no writing needed.',
      options: [
        { id: 'task', label: 'My work / a deliverable', next: 'q2_task' },
        { id: 'personal', label: 'It felt personal or unfair', next: 'q2_personal' },
        { id: 'unclear', label: 'I’m not sure what they meant', next: 'q2_unclear' },
      ],
    },
    {
      id: 'q2_task',
      prompt: 'Can you fix or improve something in the next 24 hours?',
      options: [
        { id: 'yes', label: 'Yes — there is a clear fix', next: 'q3_tone_fix' },
        {
          id: 'partly',
          label: 'Partly — I need more detail',
          next: 'cards:clarify-boss+repair-24h',
        },
        { id: 'no', label: 'No — it’s already done / too late', next: 'q3_tone_closed' },
      ],
    },
    {
      id: 'q2_personal',
      prompt: 'Right now, what is loudest in your body?',
      options: [
        { id: 'anger', label: 'Anger / heat', next: 'cards:anger-gate+boundary-script' },
        { id: 'shame', label: 'Shame / sinking', next: 'cards:facts-vs-story+self-respect-line' },
        { id: 'fear', label: 'Fear about my job', next: 'cards:facts-vs-story+clarify-boss' },
      ],
    },
    {
      id: 'q2_unclear',
      prompt: 'What would help most before you reply?',
      options: [
        { id: 'ask', label: 'Ask two clarifying questions', next: 'cards:clarify-boss' },
        { id: 'wait', label: 'Wait until I’m steadier', next: 'cards:anger-gate+clarify-boss' },
        {
          id: 'ally',
          label: 'Check with a trusted coworker first',
          next: 'cards:reality-check-ally',
        },
      ],
    },
    {
      id: 'q3_tone_fix',
      prompt: 'How do you want to show up when you respond?',
      options: [
        { id: 'repair', label: 'Own it and show a plan', next: 'cards:repair-24h+status-line' },
        {
          id: 'clarify',
          label: 'Confirm expectations first',
          next: 'cards:clarify-boss+repair-24h',
        },
        {
          id: 'pushback',
          label: 'Push back calmly on something unfair',
          next: 'cards:boundary-script',
        },
      ],
    },
    {
      id: 'q3_tone_closed',
      prompt: 'Since you can’t change the past deliverable, what’s the useful move?',
      options: [
        {
          id: 'learn',
          label: 'Capture one lesson for next time',
          next: 'cards:one-lesson+status-line',
        },
        {
          id: 'repair_rel',
          label: 'Repair the working relationship',
          next: 'cards:status-line+boundary-script',
        },
        { id: 'park', label: 'Park it for today — don’t ruminate', next: 'cards:worry-park-work' },
      ],
    },
  ],
  cards: [
    {
      id: 'repair-24h',
      kind: 'plan',
      title: '24-hour repair plan',
      lead: 'One concrete fix beats a long apology.',
      bullets: [
        'Write the expected outcome in one sentence (what “done” looks like).',
        'Block 45–90 minutes for the highest-impact fix only.',
        'Send a short status when you start and when you finish — no essay.',
      ],
    },
    {
      id: 'clarify-boss',
      kind: 'script',
      title: 'Clarifying questions',
      lead: 'Ask for facts before you defend or over-apologize.',
      bullets: [
        '“Which part mattered most to you — timeline, quality, or communication?”',
        '“What would a good version look like by [day]?”',
        '“Is there an example I should match next time?”',
      ],
    },
    {
      id: 'status-line',
      kind: 'script',
      title: 'Short status line',
      lead: 'Keep it factual and forward.',
      bullets: [
        '“Thanks for the feedback. I’m fixing [X] today and will update you by [time].”',
        '“I heard [specific point]. Here’s my plan: [one step].”',
        'Avoid: long emotional explanations, blame, or promising the impossible.',
      ],
    },
    {
      id: 'boundary-script',
      kind: 'boundary',
      title: 'Calm pushback script',
      lead: 'Name the issue without attacking the person.',
      bullets: [
        'Describe: “When feedback focuses on [X] without examples…”',
        'Effect: “…it’s hard for me to improve the right thing.”',
        'Ask: “Can we lock the priority and success criteria for next time?”',
      ],
    },
    {
      id: 'anger-gate',
      kind: 'park',
      title: 'Anger gate — reply later',
      lead: 'Hot replies create new problems.',
      bullets: [
        'Do not send anything for at least 30–60 minutes.',
        'Draft offline if you must — delete the first angry paragraph.',
        'Reply only when you can state one fact + one ask.',
      ],
    },
    {
      id: 'facts-vs-story',
      kind: 'facts',
      title: 'Facts vs story',
      lead: 'Separate what happened from what you fear it means.',
      bullets: [
        'Fact: what was said or written (quote if you can).',
        'Story: “I’m failing / they hate me / I’ll be fired.”',
        'Unknown: anything you cannot prove yet — park it.',
      ],
    },
    {
      id: 'self-respect-line',
      kind: 'reframe',
      title: 'Self-respect line',
      lead: 'You can accept feedback without collapsing.',
      bullets: [
        '“I can improve this piece of work and still be a solid professional.”',
        '“One hard conversation is data, not a verdict on my worth.”',
        'Next action: one clarifying question or one repair step — not rumination.',
      ],
    },
    {
      id: 'reality-check-ally',
      kind: 'plan',
      title: 'Reality check with an ally',
      lead: 'Borrow a calmer pair of eyes — not a gossip loop.',
      bullets: [
        'Ask one trusted person: “What do you hear in this feedback?”',
        'Share facts only — skip the story spiral.',
        'Decide one next move with them: clarify, repair, or wait.',
      ],
    },
    {
      id: 'one-lesson',
      kind: 'plan',
      title: 'One lesson card',
      lead: 'Close the loop so your mind can stop replaying it.',
      bullets: [
        'Write one change for next time (process, check-in, or draft earlier).',
        'Add it to your next similar task as a checklist item.',
        'Then stop replaying today’s conversation on loop.',
      ],
    },
    {
      id: 'worry-park-work',
      kind: 'park',
      title: 'Park the work worry',
      lead: 'If nothing useful can be done tonight, stop feeding it.',
      bullets: [
        'Write the worry in one line and a reopen time tomorrow.',
        'Until then: no replaying the meeting in your head on purpose.',
        'If it returns, say: “Scheduled — not now.”',
      ],
    },
  ],
}
