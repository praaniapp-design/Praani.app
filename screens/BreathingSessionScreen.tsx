import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDispatch, useSelector } from 'react-redux'
import { BreathingExercise } from '../components/breathing/BreathingExercise'
import { SessionCompleteStudio } from '../components/premium/SessionCompleteStudio'
import { HomeFonts } from '../constants/HomeTypography'
import { BreatheSessionTheme } from '../constants/BreatheSessionTheme'
import {
  getBreathProgramById,
  getTechniqueById,
  MORNING_ROUTINE,
} from '../data/breathingTechniques'
import type { MainStackParamList } from '../types'
import type { RootState } from '../redux/store'
import type { AppDispatch } from '../redux/store'
import { canAccessBreathingTechnique } from '../services/billing/contentAccess'
import { usePaywall } from '../components/billing/BillingPaywallProvider'
import { useContentAccess } from '../hooks/useContentAccess'
import { Icon } from '../components/ui/Icon'
import { store } from '../redux/store'
import { ResetFlowNavBar } from '../components/reset/ResetFlowNavBar'
import { useResetFlowNav } from '../hooks/useResetFlowNav'
import { advanceResetFlow, shouldAdvanceResetFlow } from '../utils/resetFlowNavigation'
import { completeSession } from '../redux/yogaSlice'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'BreathingSession'>
  route: RouteProp<MainStackParamList, 'BreathingSession'>
}

export default function BreathingSessionScreen({ navigation, route }: Props) {
  const dispatch = useDispatch<AppDispatch>()
  const insets = useSafeAreaInsets()
  const { openPaywall } = usePaywall()
  const { tryBreathingTechnique } = useContentAccess()
  const currentStreak = useSelector((s: RootState) => s.yoga?.currentStreak ?? 0)
  const allowed = useSelector((s: RootState) =>
    canAccessBreathingTechnique(s, route.params.techniqueId)
  )

  const [sessionKey, setSessionKey] = useState(0)
  const [studioOpen, setStudioOpen] = useState(false)
  const [completedMinutes, setCompletedMinutes] = useState(1)
  const sessionLoggedRef = useRef(false)

  useEffect(() => {
    if (allowed) return
    openPaywall()
    navigation.goBack()
  }, [allowed, navigation, openPaywall])

  const technique = getTechniqueById(route.params.techniqueId)
  const durationSec = route.params.durationSec ?? technique?.defaultDurationSec ?? 120

  const programStepIndex = route.params.programStepIndex
  const programId = route.params.programId
  const breathProgram = programId ? getBreathProgramById(programId) : undefined

  const programEyebrow = useMemo(() => {
    if (programId === 'morning' && programStepIndex != null) {
      return `Morning reset · Step ${programStepIndex + 1} of ${MORNING_ROUTINE.steps.length}`
    }
    if (breathProgram && programStepIndex != null) {
      return `${breathProgram.title} · Step ${programStepIndex + 1} of ${
        breathProgram.steps.length
      }`
    }
    return null
  }, [programId, programStepIndex, breathProgram])

  const advanceProgram = useCallback(() => {
    if (programId === 'morning' && programStepIndex === 0) {
      const next = MORNING_ROUTINE.steps[1]
      if (!tryBreathingTechnique(next.techniqueId)) {
        navigation.goBack()
        return
      }
      navigation.replace('BreathingSession', {
        techniqueId: next.techniqueId,
        durationSec: next.durationSec,
        programId: 'morning',
        programStepIndex: 1,
      })
      return
    }

    if (breathProgram && programStepIndex != null) {
      const nextIndex = programStepIndex + 1
      const next = breathProgram.steps[nextIndex]
      if (next) {
        if (!tryBreathingTechnique(next.techniqueId)) {
          navigation.goBack()
          return
        }
        navigation.replace('BreathingSession', {
          techniqueId: next.techniqueId,
          durationSec: next.durationSec,
          programId: breathProgram.id,
          programStepIndex: nextIndex,
        })
        return
      }
    }

    const resetParams =
      route.params.resetFlowId != null && route.params.resetStepIndex != null
        ? {
            resetFlowId: route.params.resetFlowId,
            resetStepIndex: route.params.resetStepIndex,
          }
        : undefined
    if (shouldAdvanceResetFlow(resetParams, store.getState())) {
      advanceResetFlow(dispatch, navigation, store.getState(), route.params.resetStepIndex!)
      return
    }

    navigation.goBack()
  }, [
    navigation,
    programId,
    programStepIndex,
    breathProgram,
    tryBreathingTechnique,
    dispatch,
    route.params.resetFlowId,
    route.params.resetStepIndex,
  ])

  const hasNextProgramStep = useMemo(() => {
    if (programId === 'morning' && programStepIndex === 0) return true
    if (breathProgram && programStepIndex != null) {
      return programStepIndex < breathProgram.steps.length - 1
    }
    return false
  }, [programId, programStepIndex, breathProgram])

  const resetFlowParams =
    route.params.resetFlowId != null && route.params.resetStepIndex != null
      ? {
          resetFlowId: route.params.resetFlowId,
          resetStepIndex: route.params.resetStepIndex,
        }
      : undefined
  const {
    ctx: resetCtx,
    onBack: resetBack,
    onNext: resetNext,
    onExit: resetExit,
  } = useResetFlowNav(resetFlowParams)

  const resetFlowActive = resetCtx != null
  const resetHasMoreSteps = resetCtx?.canGoNext ?? false

  const resetEyebrow = resetCtx
    ? `Daily routine · Step ${resetCtx.stepIndex + 1} of ${resetCtx.totalSteps}`
    : null

  const handleTimerComplete = useCallback(
    (stats: { elapsedSec: number; completedBreaths: number }) => {
      if (sessionLoggedRef.current) return
      sessionLoggedRef.current = true

      const durationMinutes = Math.max(1, Math.round(stats.elapsedSec / 60))
      setCompletedMinutes(durationMinutes)

      const isLastProgramStep = !hasNextProgramStep && (programId != null || breathProgram != null)

      dispatch(
        completeSession({
          courseId: route.params.techniqueId,
          completedAt: new Date().toISOString(),
          durationMinutes,
          uniquePoseSlugs: 0,
          modality: 'breathe',
          programCompleted: isLastProgramStep ? true : undefined,
        })
      )

      setStudioOpen(true)
    },
    [dispatch, route.params.techniqueId, hasNextProgramStep, programId, breathProgram]
  )

  const handleStudioRestart = useCallback(() => {
    sessionLoggedRef.current = false
    setStudioOpen(false)
    setSessionKey((k) => k + 1)
  }, [])

  const handleSessionComplete = useCallback(() => {
    if (hasNextProgramStep || resetFlowActive) {
      advanceProgram()
      return
    }
    navigation.goBack()
  }, [hasNextProgramStep, resetFlowActive, advanceProgram, navigation])

  const handleStartSuggested = useCallback(
    (techniqueId: string) => {
      const next = getTechniqueById(techniqueId)
      if (!next || !tryBreathingTechnique(techniqueId)) return
      navigation.replace('BreathingSession', {
        techniqueId,
        durationSec: next.defaultDurationSec,
      })
    },
    [navigation, tryBreathingTechnique]
  )

  if (!allowed) {
    return (
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Icon name="close" size={22} color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>
    )
  }

  if (!technique) {
    return (
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Icon name="close" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.error}>Technique not found</Text>
      </SafeAreaView>
    )
  }

  if (studioOpen) {
    return (
      <SessionCompleteStudio
        title={technique.name}
        durationMinutes={completedMinutes}
        streak={currentStreak}
        modality="breathe"
        onRestart={handleStudioRestart}
        onExit={handleSessionComplete}
        exitLabel={hasNextProgramStep || resetHasMoreSteps ? 'Continue to next step' : 'Done'}
      />
    )
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={[styles.topBar, { paddingTop: insets.top > 0 ? 4 : 12 }]}>
        <View style={styles.topBarText}>
          {resetEyebrow ? <Text style={styles.eyebrow}>{resetEyebrow}</Text> : null}
          {!resetEyebrow && programEyebrow ? (
            <Text style={styles.eyebrow}>{programEyebrow}</Text>
          ) : null}
          <Text style={styles.title} numberOfLines={1}>
            {technique.name}
          </Text>
          <Text style={styles.pattern}>{technique.timingLabel}</Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.closeBtn}
          accessibilityLabel="Close session"
          hitSlop={12}
        >
          <Icon name="close" size={22} color="rgba(255,255,255,0.9)" />
        </TouchableOpacity>
      </View>

      <View style={styles.exerciseFlex}>
        <BreathingExercise
          key={sessionKey}
          technique={technique}
          initialDurationSec={durationSec}
          onTimerComplete={handleTimerComplete}
          onStartSuggested={handleStartSuggested}
          continueLabel={hasNextProgramStep || resetHasMoreSteps ? 'Continue to next step' : 'Done'}
        />
      </View>

      {resetCtx ? (
        <ResetFlowNavBar
          stepIndex={resetCtx.stepIndex}
          totalSteps={resetCtx.totalSteps}
          currentStep={resetCtx.currentStep}
          canGoBack={resetCtx.canGoBack}
          canGoNext={resetCtx.canGoNext}
          onBack={resetBack}
          onNext={resetNext}
          onExit={resetExit}
          variant="dark"
        />
      ) : null}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BreatheSessionTheme.bg,
  },
  exerciseFlex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    zIndex: 10,
  },
  topBarText: {
    flex: 1,
    paddingRight: 12,
    gap: 2,
  },
  eyebrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: BreatheSessionTheme.accentTeal,
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 22,
    color: BreatheSessionTheme.text,
    letterSpacing: -0.5,
  },
  pattern: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: BreatheSessionTheme.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  error: {
    padding: 24,
    color: '#fff',
    fontFamily: HomeFonts.medium,
  },
})
