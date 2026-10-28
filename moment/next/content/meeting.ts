/** Before-the-Meeting Coach: four meeting types, a 90s voice prep each and a three-line script in the person's own words. */
export type MeetingKind = 'review' | 'one-on-one' | 'client' | 'hard-talk'

export interface MeetingType {
  id: MeetingKind
  label: string
  sub: string
  scriptId: string
  /** Merged: play this full reset instead of the short script clip. */
  resetId?: string
  prompts: [string, string, string]
  placeholders: [string, string, string]
  /** Builds the three-line script from the person's own answers. */
  build: (a: [string, string, string]) => string[]
}

const clean = (s: string) =>
  s
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.?!\s]+$/, '')
/** Mid-sentence: lower-case the first letter unless it starts an acronym or "I ". */
const lc = (s: string) => (/^(I\b|[A-Z]{2})/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1))

export const MEETING_TYPES: readonly MeetingType[] = [
  {
    id: 'review',
    label: 'Review',
    sub: 'Appraisal or work review',
    scriptId: 'meeting-review',
    prompts: ['Your proudest result', 'One thing you would do differently', 'What you want next'],
    placeholders: [
      'Shipped the billing revamp on time',
      'Asked for help earlier',
      'Lead the next release',
    ],
    build: ([a, b, c]) => [
      `The result I am proudest of is ${clean(a)}.`,
      `Looking back, I would ${lc(clean(b).replace(/^I would /i, ''))}.`,
      `Next, I would like to ${lc(clean(c).replace(/^to /i, ''))}.`,
    ],
  },
  {
    id: 'one-on-one',
    label: '1:1',
    sub: 'With your manager',
    scriptId: 'meeting-one-on-one',
    prompts: ['The one topic that matters most', 'What would help you', 'One update to share'],
    placeholders: [
      'My workload this sprint',
      'A decision on priorities',
      'The client demo went well',
    ],
    build: ([a, b, c]) => [
      `First, a quick update: ${lc(clean(c))}.`,
      `The main thing I want to talk about is ${lc(clean(a))}.`,
      `What would really help me is ${lc(clean(b))}.`,
    ],
  },
  {
    id: 'client',
    label: 'Client',
    sub: 'Call or presentation',
    scriptId: 'meeting-client',
    prompts: ['The outcome you want', 'Question they will likely ask', 'Your honest short answer'],
    placeholders: [
      'Sign-off on phase two',
      'Why is it delayed?',
      'One dependency slipped; new date is Friday',
    ],
    build: ([a, b, c]) => [
      `Today I would like us to reach ${lc(clean(a))}.`,
      `If asked "${clean(b)}", say: ${clean(c)}.`,
      'If unsure: "I will confirm and get back to you today."',
    ],
  },
  {
    id: 'hard-talk',
    label: 'Hard talk',
    sub: 'A difficult conversation',
    scriptId: 'meeting-hard-talk',
    resetId: 'before-a-difficult-conversation',
    prompts: [
      'What happened (facts only)',
      'How it affected the work or you',
      'What you would like next',
    ],
    placeholders: [
      'The report went out without my section',
      'I had to redo it at night',
      'A heads-up before it is sent',
    ],
    build: ([a, b, c]) => [
      `I wanted to talk about something: ${lc(clean(a))}.`,
      `It meant that ${lc(clean(b))}.`,
      `Going forward, what I would like is ${lc(clean(c))}.`,
    ],
  },
]
