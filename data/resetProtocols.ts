import type { DayPhase } from '../utils/homeTheme'

export type ResetDurationBucket = '5' | '10' | '20' | '45'

export type DailyRoutineBreatheStep = {
  modality: 'breathe'
  techniqueId: string
  durationSec: number
  label?: string
}

export type DailyRoutineYogaStep = {
  modality: 'yoga'
  courseId: string
  label?: string
}

export type DailyRoutineListenStep = {
  modality: 'listen'
  soundTrackId: string
  label?: string
}

export type DailyRoutineStep =
  | DailyRoutineBreatheStep
  | DailyRoutineYogaStep
  | DailyRoutineListenStep

export type ResetProtocol = {
  id: string
  title: string
  subtitle: string
  totalMinutesLabel: string
  bucket: ResetDurationBucket
  phases: DayPhase[]
  steps: DailyRoutineStep[]
}

export const RESET_DURATION_BUCKETS: {
  id: ResetDurationBucket
  label: string
  hint: string
}[] = [
  { id: '5', label: '5 min', hint: 'Quick reset' },
  { id: '10', label: '10 min', hint: 'Desk break' },
  { id: '20', label: '20 min', hint: 'Morning flow' },
  { id: '45', label: '45+ min', hint: 'Full practice' },
]

export const RESET_PROTOCOLS: ResetProtocol[] = [
  {
    id: 'morning-express-5',
    title: 'Express wake-up',
    subtitle: 'Breathe → calm focus',
    totalMinutesLabel: '~6 min',
    bucket: '5',
    phases: ['morning'],
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'physiological-sigh',
        durationSec: 60,
        label: 'Physiological sigh',
      },
      { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
      { modality: 'listen', soundTrackId: 'focus-meeting', label: 'Pre-meeting clarity' },
    ],
  },
  {
    id: 'morning-desk-12',
    title: 'Desk morning',
    subtitle: 'Breathe → desk yoga',
    totalMinutesLabel: '~12 min',
    bucket: '10',
    phases: ['morning', 'afternoon'],
    steps: [
      { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
      { modality: 'yoga', courseId: 'chair-professional-10', label: 'Desk yoga reset' },
    ],
  },
  {
    id: 'morning-class-22',
    title: 'Morning class',
    subtitle: 'Breathe → yoga → focus audio',
    totalMinutesLabel: '~22 min',
    bucket: '20',
    phases: ['morning'],
    steps: [
      { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
      { modality: 'yoga', courseId: 'morning-flow', label: 'Morning yoga' },
      { modality: 'listen', soundTrackId: 'focus-meeting', label: 'Focus audio' },
    ],
  },
  {
    id: 'morning-full-35',
    title: 'Full morning',
    subtitle: 'Breath program → yoga → calm',
    totalMinutesLabel: '~35 min',
    bucket: '45',
    phases: ['morning'],
    steps: [
      { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
      { modality: 'breathe', techniqueId: 'coherent', durationSec: 120, label: 'Coherent breath' },
      { modality: 'yoga', courseId: 'morning-flow', label: 'Morning yoga' },
      { modality: 'listen', soundTrackId: 'calm-anxiety', label: 'Calm audio' },
    ],
  },
  {
    id: 'afternoon-reset-10',
    title: 'Afternoon reset',
    subtitle: 'Sigh → desk yoga',
    totalMinutesLabel: '~11 min',
    bucket: '10',
    phases: ['afternoon'],
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'physiological-sigh',
        durationSec: 90,
        label: 'Physiological sigh',
      },
      { modality: 'yoga', courseId: 'chair-professional-10', label: 'Desk yoga' },
    ],
  },
  {
    id: 'evening-wind-18',
    title: 'Evening wind-down',
    subtitle: 'Long exhale → yoga → sleep audio',
    totalMinutesLabel: '~18 min',
    bucket: '20',
    phases: ['evening', 'night'],
    steps: [
      { modality: 'breathe', techniqueId: 'long-exhale', durationSec: 120, label: 'Long exhale' },
      { modality: 'yoga', courseId: 'evening-unwind', label: 'Evening yoga' },
      { modality: 'listen', soundTrackId: 'sleep-onset', label: 'Sleep onset' },
    ],
  },
  {
    id: 'stress-reset-8',
    title: 'Stress reset',
    subtitle: 'Fast breath relief',
    totalMinutesLabel: '~8 min',
    bucket: '5',
    phases: ['morning', 'afternoon', 'evening', 'night'],
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'physiological-sigh',
        durationSec: 90,
        label: 'Physiological sigh',
      },
      { modality: 'breathe', techniqueId: 'long-exhale', durationSec: 120, label: 'Long exhale' },
      { modality: 'listen', soundTrackId: 'calm-anxiety', label: 'Anxiety reset' },
    ],
  },
]

export const CUSTOM_FLOW_ID = 'custom'

export const DEFAULT_CUSTOM_ROUTINE: DailyRoutineStep[] = [
  { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
  { modality: 'yoga', courseId: 'chair-professional-10', label: 'Desk yoga reset' },
  { modality: 'listen', soundTrackId: 'focus-meeting', label: 'Pre-meeting clarity' },
]

export function getResetProtocolById(id: string): ResetProtocol | undefined {
  return RESET_PROTOCOLS.find((p) => p.id === id)
}

export function protocolsForPhaseAndBucket(
  phase: DayPhase,
  bucket: ResetDurationBucket
): ResetProtocol[] {
  return RESET_PROTOCOLS.filter((p) => p.phases.includes(phase) && p.bucket === bucket)
}

export function defaultProtocolForPhase(phase: DayPhase): ResetProtocol {
  const map: Record<DayPhase, string> = {
    morning: 'morning-desk-12',
    afternoon: 'afternoon-reset-10',
    evening: 'evening-wind-18',
    night: 'evening-wind-18',
  }
  return getResetProtocolById(map[phase]) ?? RESET_PROTOCOLS[1]
}

export function stepSummaryLabel(step: DailyRoutineStep): string {
  if (step.label) return step.label
  switch (step.modality) {
    case 'breathe':
      return 'Breathing'
    case 'yoga':
      return 'Yoga'
    case 'listen':
      return 'Listen'
    default:
      return 'Step'
  }
}

export function flowStepsSummary(steps: DailyRoutineStep[]): string {
  return steps.map(stepSummaryLabel).join(' → ')
}
