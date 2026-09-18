/**
 * Reusable question modules. Situations reference these by id rather than
 * defining their own trees — that is what keeps 24 situations to ~10 questions.
 *
 * Each option sets axis values. Options never carry advice text.
 */
import type { GuideQuestion } from './types'

export const GUIDE_QUESTIONS: GuideQuestion[] = [
  {
    id: 'q-intensity',
    prompt: 'How do you feel right now?',
    options: [
      { id: 'ok', label: 'Steady', set: { intensity: 'steady' } },
      { id: 'wound', label: 'Wound up', set: { intensity: 'activated' } },
      { id: 'flooded', label: 'Overwhelmed', set: { intensity: 'flooded' } },
    ],
  },
  {
    id: 'q-control',
    prompt: 'Can you change it today?',
    options: [
      { id: 'now', label: 'Yes, today', set: { control: 'act_now' } },
      { id: 'later', label: 'Not yet', set: { control: 'act_later' } },
      { id: 'no', label: 'It is not mine', set: { control: 'no_control' } },
    ],
  },
  {
    id: 'q-target',
    prompt: 'What is this about?',
    options: [
      { id: 'task', label: 'A task', set: { target: 'task' } },
      { id: 'person', label: 'Someone else', set: { target: 'person' } },
      { id: 'self', label: 'How I see myself', set: { target: 'self' } },
    ],
  },
  {
    id: 'q-person-need',
    prompt: 'What would help?',
    options: [
      {
        id: 'clarity',
        label: 'To understand them',
        set: { control: 'act_now', target: 'person' },
      },
      { id: 'change', label: 'Something to change', set: { control: 'act_now', target: 'person' } },
      { id: 'space', label: 'Space for now', set: { control: 'act_later', target: 'person' } },
      {
        id: 'nothing',
        label: 'Nothing — it is done',
        set: { control: 'no_control', target: 'person' },
      },
    ],
  },
  {
    id: 'q-blocker',
    prompt: 'What is stopping you?',
    options: [
      {
        id: 'unclear',
        label: 'No idea where to start',
        set: { control: 'act_now', target: 'task' },
      },
      { id: 'toobig', label: 'It feels too big', set: { control: 'act_now', target: 'task' } },
      { id: 'perfect', label: 'It will not be good enough', set: { target: 'self' } },
      { id: 'dread', label: 'I dread it', set: { intensity: 'activated', target: 'task' } },
    ],
  },
  {
    id: 'q-real-problem',
    prompt: 'Is there something real under this?',
    options: [
      { id: 'yes', label: 'Yes, something concrete', set: { target: 'task' } },
      { id: 'fuzzy', label: 'It is fuzzy', set: { target: 'unknown' } },
      {
        id: 'whatif',
        label: 'Mostly “what if”',
        set: { target: 'unknown', control: 'no_control' },
      },
    ],
  },
  {
    id: 'q-self-voice',
    prompt: 'What is the voice saying?',
    options: [
      { id: 'notgood', label: 'I am not enough', set: { target: 'self' } },
      { id: 'fraud', label: 'They will find me out', set: { target: 'self' } },
      {
        id: 'behind',
        label: 'Everyone is ahead',
        set: { target: 'self', control: 'no_control' },
      },
      { id: 'failed', label: 'I ruined it', set: { target: 'self', control: 'no_control' } },
    ],
  },
  {
    id: 'q-timing',
    prompt: 'When does this need you?',
    options: [
      { id: 'today', label: 'Today', set: { control: 'act_now' } },
      { id: 'week', label: 'This week', set: { control: 'act_later' } },
      { id: 'never', label: 'No deadline', set: { control: 'no_control' } },
    ],
  },
  {
    id: 'q-acute',
    prompt: 'What is happening right now?',
    options: [
      {
        id: 'panic',
        label: 'Racing, cannot settle',
        set: { intensity: 'flooded', target: 'self' },
      },
      {
        id: 'anger',
        label: 'Angry, want to react',
        set: { intensity: 'flooded', target: 'person' },
      },
      { id: 'numb', label: 'Flat and heavy', set: { intensity: 'steady', target: 'self' } },
      {
        id: 'unsafe',
        label: 'I am not safe',
        set: {},
        safety: 'abuse',
      },
      {
        id: 'hurt-self',
        label: 'I want to hurt myself',
        set: {},
        safety: 'self_harm',
      },
    ],
  },
  {
    id: 'q-health-gate',
    prompt: 'Is this a body symptom?',
    options: [
      {
        id: 'urgent',
        label: 'Yes, and it worries me',
        set: {},
        safety: 'medical',
      },
      {
        id: 'check',
        label: 'Yes, I can wait',
        set: { target: 'task', control: 'act_later' },
      },
      {
        id: 'thoughts',
        label: 'Mostly thoughts',
        set: { target: 'unknown', control: 'no_control' },
      },
    ],
  },
  {
    id: 'q-sleep',
    prompt: 'What is keeping you awake?',
    options: [
      {
        id: 'replay',
        label: 'Replaying something',
        set: { control: 'no_control', target: 'self' },
      },
      { id: 'tomorrow', label: 'Tomorrow’s list', set: { control: 'act_later', target: 'task' } },
      { id: 'wired', label: 'Just wired', set: { intensity: 'activated', target: 'self' } },
    ],
  },
]

const BY_ID = new Map(GUIDE_QUESTIONS.map((q) => [q.id, q]))

export function getGuideQuestion(id: string): GuideQuestion | undefined {
  return BY_ID.get(id)
}
