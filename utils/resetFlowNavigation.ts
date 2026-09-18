import type { StackNavigationProp } from '@react-navigation/stack'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import {
  resolveListenCoverUrl,
  resolveListenMediaUrl,
} from '../services/listen/resolveListenMediaUrl'
import { getTodayDailyFlow } from '../data/dailyFlowWeek'
import { getMoodFlowById } from '../data/moodFlows'
import { CUSTOM_FLOW_ID, getResetProtocolById } from '../data/resetProtocols'
import type { DailyRoutineStep } from '../data/resetProtocols'
import type { RootState } from '../redux/store'
import {
  clearActiveFlow,
  setActiveFlowStepIndex,
  startActiveFlow,
} from '../redux/dailyRoutineSlice'
import type { AppDispatch } from '../redux/store'
import type { MainStackParamList } from '../types'
import { getTechniqueById } from '../data/breathingTechniques'
import { getGuidedVideoById } from '../data/guidedVideos'
import { getYogaCourseById } from '../data/yoga-data'
import { resetToMainHome, resolveMainStackNavigation } from './navigateToMain'

export type ResetFlowRouteParams = {
  resetFlowId: string
  resetStepIndex: number
}

/** Resolve Home Daily Flow steps: curated week or user's custom stack. */
export function getTodayFlowSteps(state: RootState, date: Date = new Date()): DailyRoutineStep[] {
  if (state.dailyRoutine.dailyFlowMode === 'custom') {
    const custom = state.dailyRoutine.customDailyFlowSteps
    if (custom.length > 0) {
      return custom
    }
  }
  return getTodayDailyFlow(date).steps
}

export function resolveFlowSteps(
  flowId: string,
  customSteps: DailyRoutineStep[]
): DailyRoutineStep[] {
  if (flowId === CUSTOM_FLOW_ID) {
    return customSteps
  }
  const mood = getMoodFlowById(flowId)
  if (mood) {
    return mood.steps
  }
  const preset = getResetProtocolById(flowId)
  return preset?.steps ?? customSteps
}

export function beginResetFlow(
  dispatch: AppDispatch,
  flowId: string,
  steps: DailyRoutineStep[]
): void {
  dispatch(startActiveFlow({ flowId, steps }))
}

function goHome(navigation: StackNavigationProp<MainStackParamList>): void {
  // Reset the stack so the previous session unmounts — navigate('Main') leaves
  // breathe/yoga/video mounted and audio keeps running under Home.
  resetToMainHome(navigation)
}

function isResetStepOpenable(step: DailyRoutineStep | undefined): boolean {
  if (!step) {
    return false
  }
  switch (step.modality) {
    case 'breathe':
      return Boolean(step.techniqueId && getTechniqueById(step.techniqueId))
    case 'yoga':
      return Boolean(step.courseId && getYogaCourseById(step.courseId))
    case 'walk':
      return true
    case 'guided_video':
      return Boolean(step.videoId && getGuidedVideoById(step.videoId))
    case 'listen': {
      const session = getBundledEssentialsCatalog().sessions.find((t) => t.id === step.soundTrackId)
      const audioUrl = session ? resolveListenMediaUrl(session.audioUrl) : null
      return Boolean(session && audioUrl)
    }
    default:
      return false
  }
}

/** Ignore double-taps / complete+next races while a replace is in flight. */
let flowNavBusyUntil = 0

function beginFlowNav(): boolean {
  const now = Date.now()
  if (now < flowNavBusyUntil) {
    return false
  }
  flowNavBusyUntil = now + 600
  return true
}

export function navigateToResetStep(
  navigation: StackNavigationProp<MainStackParamList>,
  flowId: string,
  stepIndex: number,
  steps: DailyRoutineStep[]
): boolean {
  const step = steps[stepIndex]
  if (!step || !isResetStepOpenable(step)) {
    return false
  }

  const flowParams: ResetFlowRouteParams = { resetFlowId: flowId, resetStepIndex: stepIndex }
  const stack = resolveMainStackNavigation(navigation)

  const replace = stack.replace as unknown as (
    name: keyof MainStackParamList,
    params?: object
  ) => void

  switch (step.modality) {
    case 'breathe':
      replace('BreathingSession', {
        techniqueId: step.techniqueId,
        durationSec: step.durationSec,
        ...flowParams,
      })
      return true
    case 'yoga':
      replace('GuidedSession', {
        courseId: step.courseId,
        ...flowParams,
      })
      return true
    case 'walk':
      replace('WalkSession', {
        targetMinutes: step.targetMinutes,
        ...flowParams,
      })
      return true
    case 'guided_video':
      replace('GuidedVideoPlayer', {
        videoId: step.videoId,
        ...flowParams,
      })
      return true
    case 'listen': {
      const session = getBundledEssentialsCatalog().sessions.find((t) => t.id === step.soundTrackId)
      const audioUrl = session ? resolveListenMediaUrl(session.audioUrl) : null
      if (!session || !audioUrl) {
        return false
      }
      replace('MeditoPlayer', {
        audioUrl,
        title: session.title,
        coverUrl: resolveListenCoverUrl(session.coverUrl) ?? '',
        hasBackgroundSound: session.hasBackgroundSound,
        trackId: session.id,
        fileId: session.fileId,
        remoteAudioUrl: audioUrl,
        source: 'essentials',
        guideName: session.guideName ?? undefined,
        ...flowParams,
      })
      return true
    }
    default:
      return false
  }
}

export function startResetFlow(
  dispatch: AppDispatch,
  navigation: StackNavigationProp<MainStackParamList>,
  flowId: string,
  steps: DailyRoutineStep[]
): void {
  if (!beginFlowNav()) {
    return
  }
  beginResetFlow(dispatch, flowId, steps)
  let first = 0
  while (first < steps.length && !isResetStepOpenable(steps[first])) {
    first += 1
  }
  if (first >= steps.length) {
    dispatch(clearActiveFlow())
    goHome(navigation)
    return
  }
  if (first > 0) {
    dispatch(setActiveFlowStepIndex(first))
  }
  if (!navigateToResetStep(navigation, flowId, first, steps)) {
    dispatch(clearActiveFlow())
    goHome(navigation)
  }
}

/** After a step finishes (and any in-step program chain is done). */
export function advanceResetFlow(
  dispatch: AppDispatch,
  navigation: StackNavigationProp<MainStackParamList>,
  state: RootState,
  completedStepIndex: number
): void {
  const active = state.dailyRoutine.activeFlow
  if (!active) {
    goHome(navigation)
    return
  }

  // Complete + Next on the same step, or a stale next after we already moved on.
  if (completedStepIndex < active.stepIndex) {
    return
  }
  if (!beginFlowNav()) {
    return
  }

  let nextIndex = completedStepIndex + 1
  while (nextIndex < active.steps.length && !isResetStepOpenable(active.steps[nextIndex])) {
    nextIndex += 1
  }
  if (nextIndex >= active.steps.length) {
    dispatch(clearActiveFlow())
    goHome(navigation)
    return
  }

  dispatch(setActiveFlowStepIndex(nextIndex))
  if (!navigateToResetStep(navigation, active.flowId, nextIndex, active.steps)) {
    dispatch(clearActiveFlow())
    goHome(navigation)
  }
}

export function shouldAdvanceResetFlow(
  params: ResetFlowRouteParams | undefined,
  state: RootState
): boolean {
  if (!params?.resetFlowId) {
    return false
  }
  const active = state.dailyRoutine.activeFlow
  return (
    active != null &&
    active.flowId === params.resetFlowId &&
    active.stepIndex === params.resetStepIndex
  )
}

export type ResetFlowContext = {
  flowId: string
  stepIndex: number
  totalSteps: number
  currentStep: DailyRoutineStep
  canGoBack: boolean
  canGoNext: boolean
}

export function getResetFlowContext(
  params: ResetFlowRouteParams | undefined,
  state: RootState
): ResetFlowContext | null {
  if (!params?.resetFlowId || params.resetStepIndex == null) {
    return null
  }
  const active = state.dailyRoutine.activeFlow
  if (!active || active.flowId !== params.resetFlowId) {
    return null
  }
  const currentStep = active.steps[params.resetStepIndex]
  if (!currentStep) {
    return null
  }
  return {
    flowId: active.flowId,
    stepIndex: params.resetStepIndex,
    totalSteps: active.steps.length,
    currentStep,
    canGoBack: params.resetStepIndex > 0,
    canGoNext: params.resetStepIndex < active.steps.length - 1,
  }
}

export function exitResetFlow(
  dispatch: AppDispatch,
  navigation: StackNavigationProp<MainStackParamList>
): void {
  dispatch(clearActiveFlow())
  goHome(navigation)
}

export function goBackResetFlow(
  dispatch: AppDispatch,
  navigation: StackNavigationProp<MainStackParamList>,
  state: RootState,
  currentStepIndex: number
): void {
  const active = state.dailyRoutine.activeFlow
  if (!active) {
    goHome(navigation)
    return
  }
  if (currentStepIndex <= 0) {
    dispatch(clearActiveFlow())
    goHome(navigation)
    return
  }
  if (!beginFlowNav()) {
    return
  }
  let prevIndex = currentStepIndex - 1
  while (prevIndex >= 0 && !isResetStepOpenable(active.steps[prevIndex])) {
    prevIndex -= 1
  }
  if (prevIndex < 0) {
    dispatch(clearActiveFlow())
    goHome(navigation)
    return
  }
  dispatch(setActiveFlowStepIndex(prevIndex))
  if (!navigateToResetStep(navigation, active.flowId, prevIndex, active.steps)) {
    dispatch(clearActiveFlow())
    goHome(navigation)
  }
}

/** Skip current step and continue the daily routine stack. */
export function skipToNextResetFlow(
  dispatch: AppDispatch,
  navigation: StackNavigationProp<MainStackParamList>,
  state: RootState,
  currentStepIndex: number
): void {
  advanceResetFlow(dispatch, navigation, state, currentStepIndex)
}
