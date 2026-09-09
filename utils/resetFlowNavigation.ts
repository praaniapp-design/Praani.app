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
import {
  requireBreathingTechnique,
  requireEssentialsTrack,
  requireGuidedVideo,
  requireYogaCourse,
} from '../services/billing/requireMembershipAccess'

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
  const nav = navigation.navigate as unknown as (name: string) => void
  nav('Main')
}

export function navigateToResetStep(
  navigation: StackNavigationProp<MainStackParamList>,
  flowId: string,
  stepIndex: number,
  steps: DailyRoutineStep[]
): void {
  const step = steps[stepIndex]
  if (!step) {
    goHome(navigation)
    return
  }

  const flowParams: ResetFlowRouteParams = { resetFlowId: flowId, resetStepIndex: stepIndex }

  const replace = navigation.replace as unknown as (
    name: keyof MainStackParamList,
    params?: object
  ) => void

  switch (step.modality) {
    case 'breathe':
      if (!requireBreathingTechnique(step.techniqueId)) {
        return
      }
      replace('BreathingSession', {
        techniqueId: step.techniqueId,
        durationSec: step.durationSec,
        ...flowParams,
      })
      return
    case 'yoga':
      if (!requireYogaCourse(step.courseId)) {
        return
      }
      replace('GuidedSession', {
        courseId: step.courseId,
        ...flowParams,
      })
      return
    case 'walk':
      replace('WalkSession', {
        targetMinutes: step.targetMinutes,
        ...flowParams,
      })
      return
    case 'guided_video':
      if (!requireGuidedVideo(step.videoId)) {
        return
      }
      replace('GuidedVideoPlayer', {
        videoId: step.videoId,
        ...flowParams,
      })
      return
    case 'listen': {
      const session = getBundledEssentialsCatalog().sessions.find((t) => t.id === step.soundTrackId)
      const audioUrl = session ? resolveListenMediaUrl(session.audioUrl) : null
      if (!session || !audioUrl) {
        navigation.navigate('MeditoHome')
        return
      }
      if (!requireEssentialsTrack(session.id)) {
        return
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
      return
    }
    default:
      goHome(navigation)
  }
}

export function startResetFlow(
  dispatch: AppDispatch,
  navigation: StackNavigationProp<MainStackParamList>,
  flowId: string,
  steps: DailyRoutineStep[]
): void {
  beginResetFlow(dispatch, flowId, steps)
  navigateToResetStep(navigation, flowId, 0, steps)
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

  const nextIndex = completedStepIndex + 1
  if (nextIndex >= active.steps.length) {
    dispatch(clearActiveFlow())
    goHome(navigation)
    return
  }

  dispatch(setActiveFlowStepIndex(nextIndex))
  navigateToResetStep(navigation, active.flowId, nextIndex, active.steps)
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
    navigation.goBack()
    return
  }
  const prevIndex = currentStepIndex - 1
  dispatch(setActiveFlowStepIndex(prevIndex))
  navigateToResetStep(navigation, active.flowId, prevIndex, active.steps)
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
