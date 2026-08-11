import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { DEFAULT_CUSTOM_DAILY_FLOW } from '../data/dailyFlowWeek'
import { CUSTOM_FLOW_ID, DEFAULT_CUSTOM_ROUTINE } from '../data/resetProtocols'
import type { DailyRoutineStep, ResetDurationBucket } from '../data/resetProtocols'

export type DailyFlowMode = 'suggested' | 'custom'

export type ActiveResetFlow = {
  flowId: string
  steps: DailyRoutineStep[]
  stepIndex: number
}

export interface DailyRoutineState {
  customTitle: string
  customSteps: DailyRoutineStep[]
  /** preset id or `custom` */
  preferredFlowId: string
  lastDurationBucket: ResetDurationBucket
  activeFlow: ActiveResetFlow | null
  /** Home Daily Flow: use curated week vs user-built routine */
  dailyFlowMode: DailyFlowMode
  customDailyFlowSteps: DailyRoutineStep[]
}

const initialState: DailyRoutineState = {
  customTitle: 'My daily routine',
  customSteps: DEFAULT_CUSTOM_ROUTINE,
  preferredFlowId: CUSTOM_FLOW_ID,
  lastDurationBucket: '10',
  activeFlow: null,
  dailyFlowMode: 'suggested',
  customDailyFlowSteps: DEFAULT_CUSTOM_DAILY_FLOW,
}

const dailyRoutineSlice = createSlice({
  name: 'dailyRoutine',
  initialState,
  reducers: {
    setCustomRoutine(state, action: PayloadAction<{ title?: string; steps: DailyRoutineStep[] }>) {
      state.customSteps = action.payload.steps
      if (action.payload.title != null) {
        state.customTitle = action.payload.title
      }
      state.preferredFlowId = CUSTOM_FLOW_ID
    },
    setPreferredFlowId(state, action: PayloadAction<string>) {
      state.preferredFlowId = action.payload
    },
    setLastDurationBucket(state, action: PayloadAction<ResetDurationBucket>) {
      state.lastDurationBucket = action.payload
    },
    startActiveFlow(state, action: PayloadAction<{ flowId: string; steps: DailyRoutineStep[] }>) {
      state.activeFlow = {
        flowId: action.payload.flowId,
        steps: action.payload.steps,
        stepIndex: 0,
      }
      state.preferredFlowId = action.payload.flowId
    },
    setActiveFlowStepIndex(state, action: PayloadAction<number>) {
      if (state.activeFlow) {
        state.activeFlow.stepIndex = action.payload
      }
    },
    clearActiveFlow(state) {
      state.activeFlow = null
    },
    setDailyFlowMode(state, action: PayloadAction<DailyFlowMode>) {
      state.dailyFlowMode = action.payload
    },
    setCustomDailyFlowSteps(state, action: PayloadAction<DailyRoutineStep[]>) {
      state.customDailyFlowSteps = action.payload
      state.dailyFlowMode = 'custom'
    },
    /** Merge in cloud-synced fields (cross-device sync). */
    hydrate: (state, action: PayloadAction<Partial<DailyRoutineState>>) => {
      return {
        ...state,
        ...action.payload,
        dailyFlowMode: action.payload.dailyFlowMode ?? state.dailyFlowMode ?? 'suggested',
        customDailyFlowSteps:
          action.payload.customDailyFlowSteps ??
          state.customDailyFlowSteps ??
          DEFAULT_CUSTOM_DAILY_FLOW,
      }
    },
    resetDailyRoutine: () => initialState,
  },
})

export const {
  setCustomRoutine,
  setPreferredFlowId,
  setLastDurationBucket,
  startActiveFlow,
  setActiveFlowStepIndex,
  clearActiveFlow,
  setDailyFlowMode,
  setCustomDailyFlowSteps,
  resetDailyRoutine,
  hydrate: hydrateDailyRoutine,
} = dailyRoutineSlice.actions

export default dailyRoutineSlice.reducer
