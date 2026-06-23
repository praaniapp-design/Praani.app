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
      { modality: 'listen', soundTrackId: 'legacy-yawn-stretch', label: 'Yawn & stretch · 5 min' },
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
    totalMinutesLabel: '~19 min',
    bucket: '20',
    phases: ['morning'],
    steps: [
      { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
      { modality: 'yoga', courseId: 'morning-flow', label: 'Morning yoga' },
      {
        modality: 'listen',
        soundTrackId: 'legacy-quick-powerful',
        label: 'Focus meditation · 5 min',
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
        soundTrackId: 'legacy-candle-relax',
        label: 'Candle relaxation · 11 min',
      },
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
    totalMinutesLabel: '~25 min',
    bucket: '20',
    phases: ['evening', 'night'],
    steps: [
      { modality: 'breathe', techniqueId: 'long-exhale', durationSec: 120, label: 'Long exhale' },
      { modality: 'yoga', courseId: 'evening-unwind', label: 'Evening yoga' },
      { modality: 'listen', soundTrackId: 'legacy-calming', label: 'Calming meditation · 11 min' },
    ],
  },
  {
    id: 'ritual-afternoon-15',
    title: 'Afternoon ritual',
    subtitle: 'Breathe → desk yoga → body scan',
    totalMinutesLabel: '~15 min',
    bucket: '10',
    phases: ['afternoon'],
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'physiological-sigh',
        durationSec: 90,
        label: 'Physiological sigh',
      },
      { modality: 'yoga', courseId: 'chair-professional-10', label: 'Desk yoga reset' },
      {
        modality: 'listen',
        soundTrackId: 'legacy-deep-breathing',
        label: 'Deep breathing · 5 min',
      },
    ],
  },
  {
    id: 'ritual-night-20',
    title: 'Night wind-down',
    subtitle: 'Long exhale → gentle yoga → sleep audio',
    totalMinutesLabel: '~20 min',
    bucket: '20',
    phases: ['night'],
    steps: [
      { modality: 'breathe', techniqueId: 'long-exhale', durationSec: 120, label: 'Long exhale' },
      { modality: 'yoga', courseId: 'sleep-evening-10', label: 'Bedtime yoga' },
      {
        modality: 'listen',
        soundTrackId: 'legacy-deep-sleep',
        label: 'Deep sleep audio · 8 min',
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
        durationSec: 90,
        label: 'Physiological sigh',
      },
      { modality: 'breathe', techniqueId: 'long-exhale', durationSec: 120, label: 'Long exhale' },
      { modality: 'listen', soundTrackId: 'essential-body-scan-3', label: 'Body scan · 3 min' },
    ],
  },
]

export const CUSTOM_FLOW_ID = 'custom'

export const DEFAULT_CUSTOM_ROUTINE: DailyRoutineStep[] = [
  { modality: 'breathe', techniqueId: 'box', durationSec: 120, label: 'Box breathing' },
  { modality: 'yoga', courseId: 'chair-professional-10', label: 'Desk yoga reset' },
  { modality: 'listen', soundTrackId: 'legacy-quick-powerful', label: 'Focus meditation · 5 min' },
]

export function moodAdaptedProtocolForPhase(
  phase: DayPhase,
  primaryNeed: import('../redux/moodSlice').PrimaryNeed
): ResetProtocol {
  // Wired / stressed → fast breath protocol to down-regulate the nervous system
  if (primaryNeed === 'calm') {
    return getResetProtocolById('stress-reset-8') ?? defaultProtocolForPhase(phase)
  }
  // Flat / low energy → yoga-heavy protocol to lift energy
  if (primaryNeed === 'energy') {
    const id = phase === 'morning' ? 'morning-class-22' : 'morning-desk-12'
    return getResetProtocolById(id) ?? defaultProtocolForPhase(phase)
  }
  // Focus need → breath-first short protocol
  if (primaryNeed === 'focus') {
    const id = phase === 'morning' ? 'morning-express-5' : 'afternoon-reset-10'
    return getResetProtocolById(id) ?? defaultProtocolForPhase(phase)
  }
  // Rest / wind-down → match to evening/night protocols regardless of clock
  if (primaryNeed === 'rest') {
    const id = phase === 'night' ? 'ritual-night-20' : 'evening-wind-18'
    return getResetProtocolById(id) ?? defaultProtocolForPhase(phase)
  }
  // Clarity (Steady) → standard phase default
  return defaultProtocolForPhase(phase)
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
    default:
      return 'Step'
  }
}

export function flowStepsSummary(steps: DailyRoutineStep[]): string {
  return steps.map(stepSummaryLabel).join(' → ')
}
