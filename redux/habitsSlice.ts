import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { habitTodayKey } from '../engine/habitEngine'

export type HabitIconId =
  | 'water-outline'
  | 'moon-outline'
  | 'book-outline'
  | 'leaf-outline'
  | 'create-outline'
  | 'sunny-outline'
  | 'time-outline'
  | 'pulse-outline'

export type HabitColorKey = 'accent' | 'accentMuted' | 'journeyGold' | 'rest' | 'transition'

export type Habit = {
  id: string
  title: string
  icon: HabitIconId
  colorKey: HabitColorKey
  createdAt: string
  archived: boolean
  /** Set when added from the curated catalog — prevents duplicate re-adds. */
  presetId?: string
}

export interface HabitsState {
  habits: Habit[]
  /** habitId → ISO yyyy-mm-dd completion days */
  completions: Record<string, string[]>
}

export const habitsInitialState: HabitsState = {
  habits: [],
  completions: {},
}

function newHabitId(): string {
  return `habit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

const habitsSlice = createSlice({
  name: 'habits',
  initialState: habitsInitialState,
  reducers: {
    addHabit(
      state,
      action: PayloadAction<{
        title: string
        icon: HabitIconId
        colorKey: HabitColorKey
        presetId?: string
      }>
    ) {
      const { title, icon, colorKey, presetId } = action.payload
      const trimmed = title.trim()
      if (!trimmed) {
        return
      }
      if (presetId && state.habits.some((h) => !h.archived && h.presetId === presetId)) {
        return
      }
      const habit: Habit = {
        id: newHabitId(),
        title: trimmed,
        icon,
        colorKey,
        createdAt: new Date().toISOString(),
        archived: false,
        presetId,
      }
      state.habits.push(habit)
      if (!state.completions[habit.id]) {
        state.completions[habit.id] = []
      }
    },
    archiveHabit(state, action: PayloadAction<string>) {
      const habit = state.habits.find((h) => h.id === action.payload)
      if (habit) {
        habit.archived = true
      }
    },
    toggleCompletionToday(state, action: PayloadAction<{ habitId: string; day?: string }>) {
      const habitId = action.payload.habitId
      const day = action.payload.day ?? habitTodayKey()
      if (!state.habits.some((h) => h.id === habitId && !h.archived)) {
        return
      }
      const list = state.completions[habitId] ?? []
      const idx = list.indexOf(day)
      if (idx >= 0) {
        list.splice(idx, 1)
      } else {
        list.push(day)
      }
      state.completions[habitId] = list
    },
    hydrate: (state, action: PayloadAction<Partial<HabitsState>>) => {
      return { ...state, ...action.payload }
    },
    resetHabits: () => habitsInitialState,
  },
})

export const {
  addHabit,
  archiveHabit,
  toggleCompletionToday,
  hydrate: hydrateHabits,
  resetHabits,
} = habitsSlice.actions

export default habitsSlice.reducer
