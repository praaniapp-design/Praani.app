import type { DayPhase } from '../utils/homeTheme'
import { getHighStressMoodFlow, getMoodFlowForPill } from './moodFlows'
import type { PrimaryNeed } from '../redux/moodSlice'
import { checkinToMoodPill } from '../utils/homeMoodPills'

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

export type DailyRoutineWalkStep = {
  modality: 'walk'
  targetMinutes: number
  label?: string
}

export type DailyRoutineGuidedVideoStep = {
  modality: 'guided_video'
  videoId: string
  durationMin?: number
  label?: string
}

export type DailyRoutineStep =
  | DailyRoutineBreatheStep
  | DailyRoutineYogaStep
  | DailyRoutineListenStep
  | DailyRoutineWalkStep
  | DailyRoutineGuidedVideoStep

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
  { id: '10', label: '10 min', hint: 'Short practice' },
  { id: '20', label: '20 min', hint: 'Morning flow' },
  { id: '45', label: '25+ min', hint: 'Full practice' },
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
      { modality: 'listen', soundTrackId: '60-second-reset', label: '60-Second Reset · 1:31' },
    ],
  },
  {
    id: 'morning-yoga-12',
    title: 'Morning yoga',
    subtitle: 'Breathe → morning flow',
    totalMinutesLabel: '~14 min',
    bucket: '10',
    phases: ['morning', 'afternoon'],
    steps: [
      { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
      { modality: 'yoga', courseId: 'morning-flow', label: 'Morning yoga' },
    ],
  },
  {
    id: 'morning-class-22',
    title: 'Morning class',
    subtitle: 'Breathe → yoga → voice reset',
    totalMinutesLabel: '~19 min',
    bucket: '20',
    phases: ['morning'],
    steps: [
      { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
      { modality: 'yoga', courseId: 'morning-flow', label: 'Morning yoga' },
      {
        modality: 'listen',
        soundTrackId: 'start-your-day-with-clarity',
        label: 'Start Your Day With Clarity · 1:24',
      },
    ],
  },
  {
    id: 'morning-full-35',
    title: 'Full morning',
    subtitle: 'Breath program → yoga → calm',
    totalMinutesLabel: '~26 min',
    bucket: '45',
    phases: ['morning'],
    steps: [
      { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
      { modality: 'breathe', techniqueId: 'coherent', durationSec: 120, label: 'Coherent breath' },
      { modality: 'yoga', courseId: 'morning-flow', label: 'Morning yoga' },
      {
        modality: 'listen',
        soundTrackId: 'start-your-day-with-clarity',
        label: 'Start Your Day With Clarity · 1:24',
      },
    ],
  },
  {
    id: 'afternoon-reset-10',
    title: 'Afternoon reset',
    subtitle: 'Sigh → short yoga',
    totalMinutesLabel: '~10 min',
    bucket: '10',
    phases: ['afternoon'],
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'physiological-sigh',
        durationSec: 60,
        label: 'Physiological sigh',
      },
      { modality: 'yoga', courseId: 'energy-quick-8', label: 'Quick energy flow' },
    ],
  },
  {
    id: 'evening-wind-18',
    title: 'Evening wind-down',
    subtitle: 'Long exhale → yoga → voice reset',
    totalMinutesLabel: '~25 min',
    bucket: '20',
    phases: ['evening', 'night'],
    steps: [
      { modality: 'breathe', techniqueId: 'long-exhale', durationSec: 120, label: 'Long exhale' },
      { modality: 'yoga', courseId: 'evening-unwind', label: 'Evening yoga' },
      {
        modality: 'listen',
        soundTrackId: 'end-of-the-day-leave-work-where-it-is',
        label: 'End of the Day · 1:12',
      },
    ],
  },
  {
    id: 'ritual-afternoon-15',
    title: 'Afternoon ritual',
    subtitle: 'Breathe → yoga → voice reset',
    totalMinutesLabel: '~15 min',
    bucket: '10',
    phases: ['afternoon'],
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'physiological-sigh',
        durationSec: 60,
        label: 'Physiological sigh',
      },
      { modality: 'yoga', courseId: 'energy-quick-8', label: 'Quick energy flow' },
      {
        modality: 'listen',
        soundTrackId: 'when-the-day-feels-heavy',
        label: 'When the Day Feels Heavy · 0:57',
      },
    ],
  },
  {
    id: 'ritual-night-20',
    title: 'Night wind-down',
    subtitle: 'Long exhale → gentle yoga → voice reset',
    totalMinutesLabel: '~20 min',
    bucket: '20',
    phases: ['night'],
    steps: [
      { modality: 'breathe', techniqueId: 'long-exhale', durationSec: 120, label: 'Long exhale' },
      { modality: 'yoga', courseId: 'sleep-evening-10', label: 'Bedtime yoga' },
      {
        modality: 'listen',
        soundTrackId: 'the-day-is-over',
        label: 'The Day Is Over · 1:13',
      },
    ],
  },
  {
    id: 'stress-reset-8',
    title: 'Stress reset',
    subtitle: 'Fast breath relief',
    totalMinutesLabel: '~7 min',
    bucket: '5',
    phases: ['morning', 'afternoon', 'evening', 'night'],
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'physiological-sigh',
        durationSec: 60,
        label: 'Physiological sigh',
      },
      { modality: 'breathe', techniqueId: 'long-exhale', durationSec: 120, label: 'Long exhale' },
      { modality: 'listen', soundTrackId: '60-second-reset', label: '60-Second Reset · 1:31' },
    ],
  },
]

export const CUSTOM_FLOW_ID = 'custom'

export const DEFAULT_CUSTOM_ROUTINE: DailyRoutineStep[] = [
  { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
  { modality: 'yoga', courseId: 'morning-flow', label: 'Morning yoga' },
  {
    modality: 'listen',
    soundTrackId: 'too-much-to-do',
    label: 'Too Much to Do · 1:13',
  },
]

export function moodAdaptedProtocolForPhase(
  phase: DayPhase,
  primaryNeed: PrimaryNeed
): ResetProtocol {
  // Bridge legacy callers into Mood Flow stacks (not weekday Daily Flow).
  const stress = primaryNeed === 'calm' ? 7 : 4
  const energy = primaryNeed === 'energy' || primaryNeed === 'rest' ? 2 : 5
  const synthetic = {
    date: '',
    mood: 5,
    energy,
    stress,
    primaryNeed,
  }
  const flow =
    stress >= 8 ? getHighStressMoodFlow() : getMoodFlowForPill(checkinToMoodPill(synthetic))
  return {
    id: flow.id,
    title: flow.title,
    subtitle: flow.subtitle,
    totalMinutesLabel: flow.totalMinutesLabel,
    bucket: flow.bucket,
    phases: [phase],
    steps: flow.steps,
  }
}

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
    morning: 'morning-class-22',
    afternoon: 'ritual-afternoon-15',
    evening: 'evening-wind-18',
    night: 'ritual-night-20',
  }
  return getResetProtocolById(map[phase]) ?? RESET_PROTOCOLS[1]
}

export function stepSummaryLabel(step: DailyRoutineStep): string {
  if (step.label) {
    return step.label
  }
  switch (step.modality) {
    case 'breathe':
      return 'Breathing'
    case 'yoga':
      return 'Yoga'
    case 'listen':
      return 'Listen'
    case 'walk':
      return `Walk · ${step.targetMinutes} min`
    case 'guided_video':
      return step.durationMin ? `Workout video · ${step.durationMin} min` : 'Workout video'
    default:
      return 'Step'
  }
}

export function flowStepsSummary(steps: DailyRoutineStep[]): string {
  return steps.map(stepSummaryLabel).join(' → ')
}
