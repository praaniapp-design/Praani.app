import type { HabitColorKey, HabitIconId } from '../redux/habitsSlice'

export type HabitPreset = {
  id: string
  title: string
  subtitle: string
  icon: HabitIconId
  colorKey: HabitColorKey
}

/** Curated starters — sober copy, no playful language. */
export const HABIT_PRESETS: HabitPreset[] = [
  {
    id: 'hydration',
    title: 'Hydration',
    subtitle: 'Drink water through the day',
    icon: 'water-outline',
    colorKey: 'accent',
  },
  {
    id: 'sleep-on-time',
    title: 'Sleep on time',
    subtitle: 'Lights out at your planned hour',
    icon: 'moon-outline',
    colorKey: 'rest',
  },
  {
    id: 'read',
    title: 'Read',
    subtitle: 'A short focused reading block',
    icon: 'book-outline',
    colorKey: 'journeyGold',
  },
  {
    id: 'journal',
    title: 'Journal',
    subtitle: 'Capture one clear thought',
    icon: 'create-outline',
    colorKey: 'transition',
  },
  {
    id: 'stretch-break',
    title: 'Stretch break',
    subtitle: 'Step away and loosen the body',
    icon: 'leaf-outline',
    colorKey: 'accentMuted',
  },
  {
    id: 'screen-free',
    title: 'Screen-free wind-down',
    subtitle: 'Close screens before bed',
    icon: 'sunny-outline',
    colorKey: 'journeyGold',
  },
]

export const HABIT_ICON_OPTIONS: HabitIconId[] = [
  'water-outline',
  'moon-outline',
  'book-outline',
  'leaf-outline',
  'create-outline',
  'sunny-outline',
  'time-outline',
  'pulse-outline',
]

export const HABIT_COLOR_OPTIONS: HabitColorKey[] = [
  'accent',
  'accentMuted',
  'journeyGold',
  'rest',
  'transition',
]
