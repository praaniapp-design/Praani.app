/**
 * Shared card library. Cards are global and reused across situations —
 * this is what makes broad coverage possible without a tree per situation.
 *
 * Writing rules (enforced by __tests__/mindGuide.test.ts):
 * - `title` is imperative and short. It is the answer, not a topic.
 * - `action` is one sentence. No "you might consider".
 * - `steps` max 3. If it needs more, it is not a next step.
 * - `script` is verbatim copy-paste wording, only on `say` cards.
 */
import type { GuideCard } from './types'

export const GUIDE_CARDS: GuideCard[] = [
  // ── Regulate first (flooded / activated) ──────────────────────────────────
  {
    id: 'slow-exhale',
    slot: 'now',
    title: 'Slow the exhale',
    action:
      'Before deciding anything, take six breaths with the out-breath longer than the in-breath.',
    steps: [
      'Breathe in for 4, out for 8. Six rounds.',
      'Put both feet flat and unclench your jaw.',
      'Then re-read the situation once.',
    ],
    timeMin: 2,
    match: { intensity: 'flooded' },
    weight: 100,
    sourceNote: 'Parasympathetic down-regulation; standard pre-decision stabilisation',
  },
  {
    id: 'wait-before-reply',
    slot: 'now',
    title: 'Do not reply yet',
    action: 'Give yourself 30 minutes before you send, say, or decide anything.',
    steps: [
      'Close the message. Do not draft in the live window.',
      'Set a timer for 30 minutes.',
      'Reply only when you can state one fact and one ask.',
    ],
    timeMin: 30,
    match: { intensity: 'flooded', target: 'person' },
    weight: 110,
    sourceNote: 'Anger gate / delayed responding to prevent escalation',
  },
  {
    id: 'ground-five',
    slot: 'now',
    title: 'Get back in the room',
    action: 'Name five things you can see and three you can hear, out loud if you can.',
    steps: [
      'Five things you see. Three you hear. Two you feel.',
      'Drink water, slowly.',
      'Notice the panic peak has already passed.',
    ],
    timeMin: 3,
    match: { intensity: 'flooded', target: 'self' },
    weight: 105,
    sourceNote: 'Sensory grounding for acute anxiety',
  },

  // ── Act now (controllable, time-bound) ────────────────────────────────────
  {
    id: 'smallest-step',
    slot: 'now',
    title: 'Do the two-minute version',
    action: 'Pick the smallest piece that still counts as starting, and do only that.',
    steps: [
      'Name the smallest unit: one email, one paragraph, one call.',
      'Set a timer for 10 minutes.',
      'Stop when it rings. Starting was the goal.',
    ],
    timeMin: 10,
    match: { control: 'act_now', target: 'task' },
    weight: 90,
    sourceNote: 'Behavioural activation + implementation intention',
  },
  {
    id: 'one-fix-today',
    slot: 'now',
    title: 'Fix one thing today',
    action: 'Choose the single highest-impact fix and block time for it now.',
    steps: [
      'Write in one line what "done" looks like.',
      'Block 45 minutes in your calendar today.',
      'Send a one-line update when it is finished.',
    ],
    timeMin: 45,
    match: { control: 'act_now', target: 'task', intensity: 'steady' },
    weight: 95,
    sourceNote: 'Problem-Solving Therapy: single-solution commitment',
  },
  {
    id: 'ask-for-facts',
    slot: 'now',
    title: 'Ask before you assume',
    action: 'You are missing information. Ask two specific questions instead of guessing.',
    steps: [
      'Write down what you actually know versus what you are inferring.',
      'Turn the biggest gap into one direct question.',
      'Ask it today, not after more thinking.',
    ],
    timeMin: 10,
    match: { control: 'act_now', target: 'person' },
    weight: 88,
    sourceNote: 'Check-the-facts before interpersonal action',
  },
  {
    id: 'pick-and-move',
    slot: 'now',
    title: 'Pick the good-enough option',
    action: 'When options are close, the cost of deciding now is lower than deciding perfectly.',
    steps: [
      'Write the top two options only.',
      'Choose the one you can reverse more easily.',
      'Commit for one week, then review.',
    ],
    timeMin: 10,
    match: { control: 'act_now', target: 'unknown' },
    weight: 80,
    sourceNote: 'Satisficing under decision overload',
  },

  // ── Act later (real problem, wrong time) ──────────────────────────────────
  {
    id: 'book-the-slot',
    slot: 'now',
    title: 'Give it a time slot',
    action: 'This is real but not for right now. Put it in the calendar and close it.',
    steps: [
      'Write the worry in one line.',
      'Pick a specific time today or tomorrow to handle it.',
      'When it returns before then, say "scheduled, not now".',
    ],
    timeMin: 3,
    match: { control: 'act_later' },
    weight: 85,
    sourceNote: 'Worry postponement / stimulus control',
  },
  {
    id: 'write-then-close',
    slot: 'now',
    title: 'Park it on paper',
    action: 'Get it out of your head into one line so your mind stops rehearsing it.',
    steps: [
      'One sentence: "I am worried that ___."',
      'Mark it controllable, not controllable, or unknown.',
      'Close the note. Re-open only at your set time.',
    ],
    timeMin: 4,
    match: { control: 'act_later', target: 'unknown' },
    weight: 82,
    sourceNote: 'Externalising to reduce rumination load',
  },

  // ── No control (accept / defuse) ──────────────────────────────────────────
  {
    id: 'name-uncontrollable',
    slot: 'now',
    title: 'Name what is not yours',
    action: 'This one is outside your control. The move is to stop paying rent on it.',
    steps: [
      'Say plainly: "I cannot decide this outcome."',
      'Name the one thing today that IS yours.',
      'Put your next hour into that instead.',
    ],
    timeMin: 5,
    match: { control: 'no_control' },
    weight: 86,
    sourceNote: 'ACT control/influence separation',
  },
  {
    id: 'most-likely-not-worst',
    slot: 'now',
    title: 'Answer the what-if once',
    action: 'Your mind is stacking worst cases. Answer it a single time and stop.',
    steps: [
      'What is the most likely outcome, not the worst?',
      'If the worst happened, what would you actually do first?',
      'Stop there. Do not stack a new what-if.',
    ],
    timeMin: 5,
    match: { control: 'no_control', target: 'unknown' },
    weight: 88,
    sourceNote: 'Decatastrophising with a hard stop rule',
  },

  // ── Self-directed (the harsh voice) ───────────────────────────────────────
  {
    id: 'fair-friend',
    slot: 'now',
    title: 'Say it to a friend',
    action:
      'Take the sentence in your head and check whether you would say it to someone you like.',
    steps: [
      'Write the exact attacking line, word for word.',
      'Rewrite it as you would say it to a good friend.',
      'Use the second version for the rest of today.',
    ],
    timeMin: 6,
    match: { target: 'self' },
    weight: 92,
    sourceNote: 'Cognitive restructuring via compassionate reappraisal',
  },
  {
    id: 'evidence-both-ways',
    slot: 'now',
    title: 'Check it against facts',
    action: 'Treat the harsh thought as a claim that has to show evidence.',
    steps: [
      'Write the thought as one claim.',
      'List one piece of evidence for, and two against.',
      'Write the more accurate version underneath.',
    ],
    timeMin: 8,
    match: { target: 'self', intensity: 'steady' },
    weight: 90,
    sourceNote: 'Beck-style thought record, shortened',
  },
  {
    id: 'one-not-all',
    slot: 'now',
    title: 'Keep it to one thing',
    action: 'One event became a verdict on you. Shrink it back to its actual size.',
    steps: [
      'Name only what happened, without adjectives.',
      'Say: "This was one thing, on one day."',
      'Name one thing you did well this week.',
    ],
    timeMin: 5,
    match: { target: 'self', control: 'no_control' },
    weight: 87,
    sourceNote: 'Overgeneralisation correction',
  },

  // ── Say cards (verbatim scripts) ──────────────────────────────────────────
  {
    id: 'say-clarify',
    slot: 'say',
    title: 'Ask for specifics',
    action: 'Use these to get facts instead of guessing what they meant.',
    script: [
      '"Which part mattered most to you — the timing, the quality, or how I communicated it?"',
      '"What would a good version look like by Friday?"',
      '"Is there an example I should be matching?"',
    ],
    timeMin: 5,
    match: { target: 'person' },
    weight: 70,
    sourceNote: 'Clarifying enquiry before defending',
  },
  {
    id: 'say-own-it',
    slot: 'say',
    title: 'Own it briefly',
    action: 'Short and forward-looking. Long apologies make it worse.',
    script: [
      '"You are right that I missed that. I am fixing it today and will update you by 4pm."',
      '"Thanks for saying it directly. Here is my plan: [one step]."',
    ],
    timeMin: 3,
    match: { target: 'person', control: 'act_now' },
    weight: 74,
    sourceNote: 'Accountability without over-apology',
  },
  {
    id: 'say-boundary',
    slot: 'say',
    title: 'Name the line calmly',
    action: 'Describe the behaviour, its effect, and your ask. Skip the character judgement.',
    script: [
      '"When it comes to me late in the day, I cannot do it properly."',
      '"I am not able to take this on this week."',
      '"Can we agree the priority before I start?"',
    ],
    timeMin: 5,
    match: { target: 'person', intensity: 'steady' },
    weight: 76,
    sourceNote: 'DBT-style describe / effect / ask structure',
  },
  {
    id: 'say-no',
    slot: 'say',
    title: 'Decline without a case',
    action: 'A refusal does not need a justification. One line is enough.',
    script: [
      '"I cannot take that on right now."',
      '"That does not work for me this week."',
      '"I will pass on this one — thanks for asking."',
    ],
    timeMin: 2,
    match: { target: 'person', control: 'act_now' },
    weight: 72,
    sourceNote: 'Assertive refusal without over-explaining',
  },
  {
    id: 'say-repair',
    slot: 'say',
    title: 'Reopen it gently',
    action: 'Lead with your part. It lowers the other person’s guard.',
    script: [
      '"I have been thinking about yesterday. I was sharper than I meant to be."',
      '"Can we try that conversation again? I want to hear your side properly."',
    ],
    timeMin: 5,
    match: { target: 'person', control: 'act_later' },
    weight: 71,
    sourceNote: 'Relationship repair attempt',
  },

  // ── Later cards (keep it from coming back) ────────────────────────────────
  {
    id: 'later-worry-window',
    slot: 'later',
    title: 'Worry window',
    action: 'Book 15 minutes later today where worrying is allowed — and only then.',
    timeMin: 15,
    match: { control: 'act_later' },
    weight: 60,
    sourceNote: 'Scheduled worry period',
  },
  {
    id: 'later-one-lesson',
    slot: 'later',
    title: 'Bank one lesson',
    action: 'Write the single change for next time, then stop replaying it.',
    timeMin: 5,
    match: { target: 'task' },
    weight: 58,
    sourceNote: 'Closure to interrupt rehearsal loops',
  },
  {
    id: 'later-move-body',
    slot: 'later',
    title: 'Move for ten minutes',
    action: 'Walk, stretch, or step outside. Physical state change beats more thinking.',
    timeMin: 10,
    match: { intensity: 'activated' },
    weight: 62,
    sourceNote: 'Behavioural state shift after activation',
  },
  {
    id: 'later-tell-someone',
    slot: 'later',
    title: 'Say it to one person',
    action: 'Tell one person you trust the plain version, not the spiral version.',
    timeMin: 15,
    match: { target: 'self' },
    weight: 59,
    sourceNote: 'Social reality-check without co-rumination',
  },
  {
    id: 'later-protect-sleep',
    slot: 'later',
    title: 'Protect tonight',
    action: 'Nothing about this gets decided after 9pm. Write it down and go to bed.',
    timeMin: 5,
    match: { control: 'no_control' },
    weight: 57,
    sourceNote: 'Sleep protection during rumination',
  },
]

const BY_ID = new Map(GUIDE_CARDS.map((c) => [c.id, c]))

export function getGuideCard(id: string): GuideCard | undefined {
  return BY_ID.get(id)
}
