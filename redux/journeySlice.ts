/**
 * journeySlice — stores the user's named wellness journeys.
 *
 * A Journey is an ordered list of JourneyBlocks (breathe / move / listen).
 * At play-time each block is converted to a DailyRoutineStep and handed to
 * the existing resetFlow navigation machinery.
 */
import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

// ─── Types ────────────────────────────────────────────────────────────────────

export type JourneyBlockType = 'breathe' | 'move' | 'listen'

export type JourneyBlock = {
  /** Unique per-list id (for React keys + reorder). */
  id: string
  type: JourneyBlockType
  activityId: string
  activityLabel: string
  activitySubtitle: string
  /** User-chosen duration in seconds. */
  durationSec: number
}

export type Journey = {
  id: string
  name: string
  createdAt: number
  blocks: JourneyBlock[]
}

export interface JourneyState {
  journeys: Journey[]
  activeJourneyId: string | null
}

// ─── Seed (shown on first launch) ────────────────────────────────────────────

export const SEED_JOURNEY: Journey = {
  id: 'seed-morning',
  name: 'Morning Flow',
  createdAt: 0,
  blocks: [
    {
      id: 'seed-b1',
      type: 'breathe',
      activityId: 'box',
      activityLabel: 'Box Breathing',
      activitySubtitle: 'Calm & centre · 2 min',
      durationSec: 120,
    },
    {
      id: 'seed-b2',
      type: 'move',
      activityId: 'morning-flow',
      activityLabel: 'Morning Flow',
      activitySubtitle: 'Full body · 22 min',
      durationSec: 22 * 60,
    },
    {
      id: 'seed-b3',
      type: 'listen',
      activityId: 'legacy-quick-powerful',
      activityLabel: 'Quick Powerful Meditation',
      activitySubtitle: 'Focus · 5 min',
      durationSec: 5 * 60,
    },
  ],
}

export const journeyInitialState: JourneyState = {
  journeys: [SEED_JOURNEY],
  activeJourneyId: 'seed-morning',
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

let _c = 1
export function newBlockId(): string {
  return `blk-${Date.now()}-${_c++}`
}

export function newJourneyId(): string {
  return `jny-${Date.now()}`
}

export function journeyTotalMinutes(journey: Journey): number {
  return Math.round(journey.blocks.reduce((sum, b) => sum + b.durationSec, 0) / 60)
}

// ─── Slice ────────────────────────────────────────────────────────────────────

const journeySlice = createSlice({
  name: 'journey',
  initialState: journeyInitialState,
  reducers: {
    /** Create or fully replace a journey. Sets it as active. */
    upsertJourney(state, action: PayloadAction<Journey>) {
      const idx = state.journeys.findIndex((j) => j.id === action.payload.id)
      if (idx >= 0) {
        state.journeys[idx] = action.payload
      } else {
        state.journeys.push(action.payload)
      }
      state.activeJourneyId = action.payload.id
    },
    deleteJourney(state, action: PayloadAction<string>) {
      state.journeys = state.journeys.filter((j) => j.id !== action.payload)
      if (state.activeJourneyId === action.payload) {
        state.activeJourneyId = state.journeys[0]?.id ?? null
      }
    },
    setActiveJourneyId(state, action: PayloadAction<string | null>) {
      state.activeJourneyId = action.payload
    },
    hydrate(state, action: PayloadAction<Partial<JourneyState>>) {
      return { ...state, ...action.payload }
    },
    resetJourneys: () => journeyInitialState,
  },
})

export const {
  upsertJourney,
  deleteJourney,
  setActiveJourneyId,
  hydrate: hydrateJourney,
  resetJourneys,
} = journeySlice.actions

export default journeySlice.reducer
