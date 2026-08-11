import type { DailyRoutineStep } from './resetProtocols'
import { mondayBasedWeekdayIndex } from './weeklyFeaturedPractice'

export type DailyFlowDay = {
  weekdayIndex: number // 0=Mon .. 6=Sun
  title: string
  subtitle: string
  steps: DailyRoutineStep[]
}

/**
 * Curated Mon–Sun morning flow: Breathe → Yoga → Walk → Meditate.
 * Content is non-repeating across the week; weekends are fuller.
 */
export const WEEKLY_DAILY_FLOW: DailyFlowDay[] = [
  {
    weekdayIndex: 0,
    title: 'Monday Reset',
    subtitle: 'Breathe · Yoga · Walk · Meditate · ~27 min',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'box',
        durationSec: 120,
        label: 'Box breathing',
      },
      { modality: 'yoga', courseId: 'morning-flow', label: 'Morning wake-up' },
      { modality: 'walk', targetMinutes: 10, label: 'Walk · 10 min' },
      {
        modality: 'listen',
        soundTrackId: 'essential-body-scan-3',
        label: 'Body scan · 3 min',
      },
    ],
  },
  {
    weekdayIndex: 1,
    title: 'Tuesday Lift',
    subtitle: 'Breathe · Yoga · Walk · Meditate · ~26 min',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'physiological-sigh',
        durationSec: 60,
        label: 'Physiological sigh',
      },
      { modality: 'yoga', courseId: 'energy-quick-8', label: 'Quick energy' },
      { modality: 'walk', targetMinutes: 15, label: 'Walk · 15 min' },
      {
        modality: 'listen',
        soundTrackId: 'legacy-power-of-love',
        label: 'Power of Love · 2 min',
      },
    ],
  },
  {
    weekdayIndex: 2,
    title: 'Wednesday Open',
    subtitle: 'Breathe · Yoga · Walk · Meditate · ~29 min',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'coherent',
        durationSec: 120,
        label: 'Coherent breath',
      },
      { modality: 'yoga', courseId: 'hip-lunch-12', label: 'Open the hips' },
      { modality: 'walk', targetMinutes: 10, label: 'Walk · 10 min' },
      {
        modality: 'listen',
        soundTrackId: 'legacy-deep-breathing',
        label: 'Deep Breathing · 5 min',
      },
    ],
  },
  {
    weekdayIndex: 3,
    title: 'Thursday Focus',
    subtitle: 'Breathe · Yoga · Walk · Meditate · ~28 min',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'diaphragmatic',
        durationSec: 120,
        label: 'Diaphragmatic',
      },
      { modality: 'yoga', courseId: 'focus-balance-10', label: 'Balance & focus' },
      { modality: 'walk', targetMinutes: 10, label: 'Walk · 10 min' },
      {
        modality: 'listen',
        soundTrackId: 'essential-breathing-6',
        label: 'Breathing meditation · 6 min',
      },
    ],
  },
  {
    weekdayIndex: 4,
    title: 'Friday Strength',
    subtitle: 'Breathe · Yoga · Walk · Meditate · ~32 min',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'ujjayi',
        durationSec: 120,
        label: 'Ujjayi',
      },
      { modality: 'yoga', courseId: 'strength-core-15', label: 'Core & strength' },
      { modality: 'walk', targetMinutes: 10, label: 'Walk · 10 min' },
      {
        modality: 'listen',
        soundTrackId: 'legacy-yawn-stretch',
        label: 'Yawn and Stretch · 5 min',
      },
    ],
  },
  {
    weekdayIndex: 5,
    title: 'Saturday Full',
    subtitle: 'Breathe · Yoga · Walk · Meditate · ~48 min',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'bhramari',
        durationSec: 120,
        label: 'Bhramari',
      },
      { modality: 'yoga', courseId: 'lunch-flow-15', label: 'Balanced flow' },
      { modality: 'walk', targetMinutes: 20, label: 'Walk · 20 min' },
      {
        modality: 'listen',
        soundTrackId: 'legacy-calming',
        label: 'Calming Meditation · 11 min',
      },
    ],
  },
  {
    weekdayIndex: 6,
    title: 'Sunday Ease',
    subtitle: 'Breathe · Yoga · Walk · Meditate · ~35 min',
    steps: [
      {
        modality: 'breathe',
        techniqueId: 'long-exhale',
        durationSec: 120,
        label: 'Long exhale',
      },
      { modality: 'yoga', courseId: 'energy-sun-12', label: 'Gentle sun flow' },
      { modality: 'walk', targetMinutes: 10, label: 'Walk · 10 min' },
      {
        modality: 'listen',
        soundTrackId: 'legacy-candle-relax',
        label: 'Candle Relaxation · 11 min',
      },
    ],
  },
]

/** Sensible 4-step starter when the user builds a custom daily flow. */
export const DEFAULT_CUSTOM_DAILY_FLOW: DailyRoutineStep[] = [
  {
    modality: 'breathe',
    techniqueId: 'box',
    durationSec: 120,
    label: 'Box breathing',
  },
  { modality: 'yoga', courseId: 'morning-flow', label: 'Morning wake-up' },
  { modality: 'walk', targetMinutes: 10, label: 'Walk · 10 min' },
  {
    modality: 'listen',
    soundTrackId: 'essential-body-scan-3',
    label: 'Body scan · 3 min',
  },
]

export function getDailyFlowForWeekday(weekdayIndex: number): DailyFlowDay {
  const idx = ((weekdayIndex % 7) + 7) % 7
  return WEEKLY_DAILY_FLOW[idx] ?? WEEKLY_DAILY_FLOW[0]
}

export function getTodayDailyFlow(date: Date = new Date()): DailyFlowDay {
  return getDailyFlowForWeekday(mondayBasedWeekdayIndex(date))
}
