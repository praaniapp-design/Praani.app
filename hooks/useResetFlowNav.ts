import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { useCallback, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { store } from '../redux/store'
import type { AppDispatch } from '../redux/store'
import type { RootState } from '../redux/store'
import type { MainStackParamList } from '../types'
import type { ResetFlowRouteParams } from '../utils/resetFlowNavigation'
import {
  exitResetFlow,
  getResetFlowContext,
  goBackResetFlow,
  skipToNextResetFlow,
} from '../utils/resetFlowNavigation'

export function useResetFlowNav(params: ResetFlowRouteParams | undefined) {
  const dispatch = useDispatch<AppDispatch>()
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>()
  const activeFlow = useSelector((s: RootState) => s.dailyRoutine.activeFlow)

  const ctx = useMemo(() => {
    if (!params?.resetFlowId || params.resetStepIndex == null || !activeFlow) {
      return null
    }
    if (activeFlow.flowId !== params.resetFlowId) {
      return null
    }
    return getResetFlowContext(params, { dailyRoutine: { activeFlow } } as RootState)
  }, [params, activeFlow])

  const onBack = useCallback(() => {
    if (!ctx || params?.resetStepIndex == null) {
      return
    }
    goBackResetFlow(dispatch, navigation, store.getState(), params.resetStepIndex)
  }, [ctx, dispatch, navigation, params?.resetStepIndex])

  const onNext = useCallback(() => {
    if (!ctx || params?.resetStepIndex == null) {
      return
    }
    skipToNextResetFlow(dispatch, navigation, store.getState(), params.resetStepIndex)
  }, [ctx, dispatch, navigation, params?.resetStepIndex])

  const onExit = useCallback(() => {
    exitResetFlow(dispatch, navigation)
  }, [dispatch, navigation])

  return { ctx, onBack, onNext, onExit }
}
