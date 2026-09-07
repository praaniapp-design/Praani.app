import type { DailyRoutineStep } from './resetProtocols'
import { dailyWorkoutVideoIdForWeekday, DEFAULT_CUSTOM_DAILY_FLOW } from './dailyFlowWeek'
import { getMoodFlowForPill } from './moodFlows'
import { mondayBasedWeekdayIndex } from './weeklyFeaturedPractice'

export type DailyFlowTone = 'energize' | 'steady' | 'wind_down'

export type DailyFlowTemplate = {
  id: string
  name: string
  subtitle: string
  tone: DailyFlowTone
  /** Build steps for a given weekday (0=Mon). */
  buildSteps: (weekdayIndex: number) => DailyRoutineStep[]
}

function weekdayBreathe(weekdayIndex: number): DailyRoutineStep {
  const techniques = ['box', 'physiological-sigh', 'coherent'] as const
  const id = techniques[((weekdayIndex % 3) + 3) % 3]!
  const labels: Record<(typeof techniques)[number], string> = {
    box: 'Box breathing',
    'physiological-sigh': 'Physiological sigh',
    coherent: 'Coherent breath',
  }
  return {
    modality: 'breathe',
    techniqueId: id,
    durationSec: 120,
    label: labels[id],
  }
}

export const DAILY_FLOW_TEMPLATES: DailyFlowTemplate[] = [
  {
    id: 'praani-morning',
    name: 'Praani morning',
    subtitle: 'Breathe → weekday workout → walk',
    tone: 'energize',
    buildSteps: (weekdayIndex) => [
      weekdayBreathe(weekdayIndex),
      {
        modality: 'guided_video',
        videoId: dailyWorkoutVideoIdForWeekday(weekdayIndex),
        durationMin: 30,
        label: 'Workout video',
      },
      { modality: 'walk', targetMinutes: 10, label: 'Walk · 10 min' },
    ],
  },
  {
    id: 'gentle-start',
    name: 'Gentle start',
    subtitle: 'Steady breath → yoga → body scan',
    tone: 'steady',
    buildSteps: () => [...DEFAULT_CUSTOM_DAILY_FLOW],
  },
  {
    id: 'desk-day',
    name: 'Desk day',
    subtitle: 'Quick sigh → calm yoga → short walk',
    tone: 'steady',
    buildSteps: () => [
      {
        modality: 'breathe',
        techniqueId: 'physiological-sigh',
        durationSec: 120,
        label: 'Physiological sigh',
      },
      { modality: 'yoga', courseId: 'calm-breath-10', label: 'Breath & center' },
      { modality: 'walk', targetMinutes: 5, label: 'Walk · 5 min' },
    ],
  },
  {
    id: 'wind-down',
    name: 'Evening close',
    subtitle: 'Long exhale → evening yoga → sleep audio',
    tone: 'wind_down',
    buildSteps: () => [...getMoodFlowForPill('sleepy').steps],
  },
]

const BY_ID = new Map(DAILY_FLOW_TEMPLATES.map((t) => [t.id, t]))

export function getDailyFlowTemplate(id: string): DailyFlowTemplate | undefined {
  return BY_ID.get(id)
}

export function resolveTemplateSteps(
  templateId: string,
  date: Date = new Date()
): DailyRoutineStep[] {
  const template = BY_ID.get(templateId)
  if (!template) {
    return [...DEFAULT_CUSTOM_DAILY_FLOW]
  }
  return template.buildSteps(mondayBasedWeekdayIndex(date))
}
