import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import type { AppStateStatus } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { HabitGlassCard } from '../components/habits/HabitGlassCard'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
import { ResetFlowNextButton } from '../components/reset/ResetFlowNextButton'
import { WalkDurationPicker } from '../components/walk/WalkDurationPicker'
import { WalkFullscreenTimer } from '../components/walk/WalkFullscreenTimer'
import { WalkSessionControls } from '../components/walk/WalkSessionControls'
import { PlayerAtmosphereBackground } from '../components/session/PlayerAtmosphereBackground'
import { HabitTheme } from '../constants/HabitTheme'
import { BreatheSessionTheme } from '../constants/BreatheSessionTheme'
import { DisplayFonts, HomeFonts, NumericFonts } from '../constants/HomeTypography'
import { PraaniTheme, HomeStudioTheme } from '../constants/HomeStudioTheme'
import { cadenceFromDetector, createStepDetector } from '../engine/walk/stepDetector'
import type { StepDetectorState } from '../engine/walk/stepDetector'
import { createFusionState, fuseMotionSample, fusePedometerSteps } from '../engine/walk/stepFusion'
import type { FusionState } from '../engine/walk/stepFusion'
import {
  confidenceLabel,
  durationMinutesFromMs,
  formatElapsed,
  resolveDistanceKm,
} from '../engine/walk/walkMetrics'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { useSessionLeaveGuard } from '../hooks/useSessionLeaveGuard'
import { leaveToMainOrBack } from '../utils/navigateToMain'
import { useResetFlowNav } from '../hooks/useResetFlowNav'
import { completeSession } from '../redux/yogaSlice'
import { store } from '../redux/store'
import {
  isWalkSensingSupported,
  requestWalkMotionPermission,
  resolveWalkSensorPort,
} from '../services/walk/walkPermission'
import { startGpsDistanceTracking } from '../services/walk/gpsDistance'
import type { GpsDistanceHandle } from '../services/walk/gpsDistance'
import { WALK_COURSE_ID, WALK_MIN_SESSION_MS } from '../services/walk/walkTypes'
import type {
  CarryMode,
  SignalQuality,
  WalkPermissionStatus,
  WalkSessionPhase,
} from '../services/walk/walkTypes'
import type { MainStackParamList } from '../types'
import { advanceResetFlow, shouldAdvanceResetFlow } from '../utils/resetFlowNavigation'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'WalkSession'>
  route: RouteProp<MainStackParamList, 'WalkSession'>
}

type ConfirmKind = 'leave' | 'discard-short' | null

const WALK_ACCENT = PraaniTheme.primary
const DEFAULT_TARGET_MIN = 10
const WALK_WARNING_BG = 'rgba(244, 178, 62, 0.14)'
const WALK_WARNING_BORDER = 'rgba(180, 120, 20, 0.28)'
const WALK_WARNING_TEXT = '#92400E'
const WALK_ATMOSPHERE = require('../assets/session/walk-atmosphere.png')

export function WalkSessionScreen({ navigation, route }: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const routeTarget = route.params?.targetMinutes
  const resetParams = useMemo(
    () =>
      route.params?.resetFlowId != null && route.params?.resetStepIndex != null
        ? {
            resetFlowId: route.params.resetFlowId,
            resetStepIndex: route.params.resetStepIndex,
          }
        : undefined,
    [route.params?.resetFlowId, route.params?.resetStepIndex]
  )
  const { ctx: resetCtx, onNext: resetNext, onExit: resetExit } = useResetFlowNav(resetParams)

  const [permission, setPermission] = useState<WalkPermissionStatus>('unknown')
  const [phase, setPhase] = useState<WalkSessionPhase>('idle')
  const [steps, setSteps] = useState(0)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [cadence, setCadence] = useState(0)
  const [bgPaused, setBgPaused] = useState(false)
  const [confirm, setConfirm] = useState<ConfirmKind>(null)
  const [targetMinutes, setTargetMinutes] = useState(
    routeTarget && routeTarget > 0 ? routeTarget : DEFAULT_TARGET_MIN
  )
  const [signalQuality, setSignalQuality] = useState<SignalQuality | null>(null)
  const [carryMode, setCarryMode] = useState<CarryMode>('unknown')
  const [confidence, setConfidence] = useState(0.5)
  const [sensorLabel, setSensorLabel] = useState('Device motion')
  const [summary, setSummary] = useState<{
    steps: number
    elapsedMs: number
    cadence: number
    distanceKm: number
    confidence: number
    source: string
  } | null>(null)

  useEffect(() => {
    if (routeTarget && routeTarget > 0) {
      setTargetMinutes(routeTarget)
    }
  }, [routeTarget])

  const detectorRef = useRef<StepDetectorState | null>(null)
  const fusionRef = useRef<FusionState | null>(null)
  const unsubRef = useRef<(() => void) | null>(null)
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const gpsRef = useRef<GpsDistanceHandle | null>(null)
  const startedAtRef = useRef(0)
  const pausedAccumRef = useRef(0)
  const pauseStartedRef = useRef<number | null>(null)
  const phaseRef = useRef<WalkSessionPhase>('idle')
  const walkSourceRef = useRef<'motion' | 'pedometer' | 'fused'>('motion')

  phaseRef.current = phase

  const stopSensors = useCallback(() => {
    unsubRef.current?.()
    unsubRef.current = null
    gpsRef.current?.stop()
    gpsRef.current = null
    if (tickRef.current) {
      clearInterval(tickRef.current)
      tickRef.current = null
    }
  }, [])

  useEffect(() => () => stopSensors(), [stopSensors])
  useSessionLeaveGuard(stopSensors)

  const liveElapsed = useCallback(() => {
    if (!startedAtRef.current) {
      return 0
    }
    const pauseExtra = pauseStartedRef.current != null ? Date.now() - pauseStartedRef.current : 0
    return Math.max(0, Date.now() - startedAtRef.current - pausedAccumRef.current - pauseExtra)
  }, [])

  const applyTickUi = useCallback((fusion: FusionState) => {
    const tick = fusion.lastTick
    if (!tick) {
      return
    }
    setSteps(tick.steps)
    setCadence(tick.cadenceSpm)
    setSignalQuality(tick.signalQuality)
    setCarryMode(tick.carryMode)
    setConfidence(tick.confidence)
    if (fusion.detector) {
      detectorRef.current = fusion.detector
    }
  }, [])

  const beginListening = useCallback(async () => {
    const resolved = await resolveWalkSensorPort()
    if (!resolved) {
      setPermission('unsupported')
      return
    }

    const now = Date.now()
    startedAtRef.current = now
    pausedAccumRef.current = 0
    pauseStartedRef.current = null
    const detector = createStepDetector(now, 'unknown')
    detectorRef.current = detector
    const preferred = resolved.capabilities.kind
    walkSourceRef.current = preferred === 'pedometer' ? 'pedometer' : 'motion'
    fusionRef.current = createFusionState(preferred, detector)
    setSensorLabel(resolved.capabilities.label)
    setSteps(0)
    setCadence(0)
    setElapsedMs(0)
    setSummary(null)
    setBgPaused(false)
    setConfirm(null)
    setSignalQuality(null)
    setCarryMode('unknown')
    setConfidence(0.5)
    setPhase('calibrating')

    unsubRef.current?.()
    gpsRef.current?.stop()
    gpsRef.current = startGpsDistanceTracking()

    const unsub = await resolved.port.subscribe({
      onSample: (sample) => {
        if (phaseRef.current !== 'calibrating' && phaseRef.current !== 'active') {
          return
        }
        const fusion = fusionRef.current
        if (!fusion) {
          return
        }
        const next = fuseMotionSample(fusion, sample)
        fusionRef.current = next
        if (next.detector?.calibrated && phaseRef.current === 'calibrating') {
          setPhase('active')
        }
        applyTickUi(next)
      },
      onTick: (tick) => {
        if (phaseRef.current !== 'calibrating' && phaseRef.current !== 'active') {
          return
        }
        const fusion = fusionRef.current
        if (!fusion) {
          return
        }
        const next = fusePedometerSteps(fusion, tick.steps, tick.timestampMs)
        fusionRef.current = next
        walkSourceRef.current = 'pedometer'
        if (phaseRef.current === 'calibrating') {
          // Pedometer doesn't need 12s calibration — go active quickly.
          setPhase('active')
          if (next.detector) {
            next.detector = { ...next.detector, calibrated: true }
            fusionRef.current = next
          }
        }
        applyTickUi(next)
      },
    })
    unsubRef.current = unsub

    if (tickRef.current) {
      clearInterval(tickRef.current)
    }
    tickRef.current = setInterval(() => {
      if (phaseRef.current === 'paused') {
        return
      }
      setElapsedMs(liveElapsed())
    }, 250)
  }, [applyTickUi, liveElapsed])

  const onStart = async () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    const supported = await isWalkSensingSupported()
    if (!supported) {
      setPermission('unsupported')
      return
    }
    const status = await requestWalkMotionPermission()
    setPermission(status)
    if (status !== 'granted') {
      return
    }
    await beginListening()
  }

  const onPause = () => {
    if (phase !== 'active' && phase !== 'calibrating') {
      return
    }
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    pauseStartedRef.current = Date.now()
    setPhase('paused')
  }

  const onResume = () => {
    if (phase !== 'paused') {
      return
    }
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    if (pauseStartedRef.current != null) {
      pausedAccumRef.current += Date.now() - pauseStartedRef.current
      pauseStartedRef.current = null
    }
    setBgPaused(false)
    setPhase(detectorRef.current?.calibrated ? 'active' : 'calibrating')
  }

  const onTogglePlay = () => {
    if (phase === 'paused') {
      onResume()
    } else {
      onPause()
    }
  }

  const discardAndLeave = useCallback(() => {
    stopSensors()
    setConfirm(null)
    setPhase('idle')
    setSteps(0)
    setElapsedMs(0)
    setCadence(0)
    detectorRef.current = null
    leaveToMainOrBack(navigation)
  }, [navigation, stopSensors])

  const finalizeSave = useCallback(
    (elapsed: number, stepCount: number, cad: number) => {
      const distanceKm = resolveDistanceKm({
        steps: stepCount,
        gpsDistanceM: gpsRef.current?.getDistanceMeters() ?? null,
      })
      const conf = fusionRef.current?.lastTick?.confidence ?? confidence
      const source = walkSourceRef.current
      dispatch(
        completeSession({
          courseId: WALK_COURSE_ID,
          completedAt: new Date().toISOString(),
          durationMinutes: durationMinutesFromMs(elapsed),
          uniquePoseSlugs: 0,
          modality: 'walk',
          estimatedSteps: stepCount,
          estimatedDistanceKm: distanceKm,
          avgCadenceSpm: cad,
          walkConfidence: conf,
          walkSource: source,
        })
      )
      if (Platform.OS !== 'web') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      }
      stopSensors()
      setSummary({
        steps: stepCount,
        elapsedMs: elapsed,
        cadence: cad,
        distanceKm,
        confidence: conf,
        source,
      })
      setPhase('ended')
      setConfirm(null)

      if (shouldAdvanceResetFlow(resetParams, store.getState())) {
        // Defer so summary can flash briefly; user can also tap Next on summary
      }
    },
    [dispatch, stopSensors, resetParams, confidence]
  )

  const continueAfterWalk = useCallback(() => {
    stopSensors()
    if (shouldAdvanceResetFlow(resetParams, store.getState())) {
      advanceResetFlow(dispatch, navigation, store.getState(), resetParams!.resetStepIndex)
      return
    }
    leaveToMainOrBack(navigation)
  }, [dispatch, navigation, resetParams, stopSensors])

  const handleResetNext = useCallback(() => {
    stopSensors()
    resetNext()
  }, [resetNext, stopSensors])

  const handleResetExit = useCallback(() => {
    stopSensors()
    resetExit()
  }, [resetExit, stopSensors])

  const onEndPress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    const elapsed = liveElapsed()
    setElapsedMs(elapsed)
    if (elapsed < WALK_MIN_SESSION_MS) {
      setConfirm('discard-short')
      return
    }
    const stepCount = fusionRef.current?.lastTick?.steps ?? detectorRef.current?.steps ?? steps
    const cad =
      fusionRef.current?.lastTick?.cadenceSpm ??
      (detectorRef.current ? cadenceFromDetector(detectorRef.current) : cadence)
    finalizeSave(elapsed, stepCount, cad)
  }

  const onBackPress = () => {
    if (resetCtx) {
      handleResetExit()
      return
    }
    const isRunning = phase === 'calibrating' || phase === 'active' || phase === 'paused'
    if (isRunning) {
      setConfirm('leave')
      return
    }
    stopSensors()
    leaveToMainOrBack(navigation)
  }

  useEffect(() => {
    const onAppState = (next: AppStateStatus) => {
      if (
        next !== 'active' &&
        (phaseRef.current === 'active' || phaseRef.current === 'calibrating')
      ) {
        pauseStartedRef.current = Date.now()
        setPhase('paused')
        setBgPaused(true)
      }
    }
    const sub = AppState.addEventListener('change', onAppState)
    return () => sub.remove()
  }, [])

  const distanceKm = resolveDistanceKm({
    steps,
    gpsDistanceM: gpsRef.current?.getDistanceMeters() ?? null,
  })
  const calibrating = phase === 'calibrating'
  const running = phase === 'calibrating' || phase === 'active' || phase === 'paused'
  const qualityMessage =
    !calibrating && signalQuality?.message && phase === 'active' ? signalQuality.message : null

  return (
    <View style={styles.root}>
      <PlayerAtmosphereBackground source={WALK_ATMOSPHERE} />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
        {!running ? (
          <View style={styles.header}>
            <HeaderBackButton onPress={onBackPress} color={BreatheSessionTheme.text} />
            <Text style={styles.headerTitle}>Walk session</Text>
            <View style={styles.headerSpacer} />
          </View>
        ) : (
          <View style={styles.liveHeader} pointerEvents="box-none">
            <View style={styles.liveHeaderRow}>
              <View style={styles.metaPill}>
                <Text style={styles.metaPillText}>
                  {calibrating
                    ? 'Calibrating'
                    : phase === 'paused'
                    ? 'Paused'
                    : `${steps.toLocaleString()} steps`}
                </Text>
              </View>
              <Pressable
                onPress={onBackPress}
                style={({ pressed }) => [styles.closeBtn, pressed && styles.closePressed]}
                accessibilityRole="button"
                accessibilityLabel="Leave walk"
              >
                <Icon name="close" size={22} color={BreatheSessionTheme.text} />
              </Pressable>
            </View>
          </View>
        )}

        {permission === 'unsupported' ? (
          <View style={styles.centerBlock}>
            <HabitGlassCard style={styles.statusCard} accentEdge>
              <Text style={styles.statusTitle}>Motion not available</Text>
              <Text style={styles.statusBody}>
                Active Walk needs a phone browser/PWA with motion sensors, or a native build with
                the OS pedometer. Open this app on your phone to start a session.
              </Text>
              <Pressable
                onPress={onBackPress}
                style={styles.secondaryBtn}
                accessibilityRole="button"
              >
                <Text style={styles.secondaryBtnText}>Back</Text>
              </Pressable>
            </HabitGlassCard>
          </View>
        ) : null}

        {permission === 'denied' ? (
          <View style={styles.centerBlock}>
            <HabitGlassCard style={styles.statusCard} accentEdge>
              <Text style={styles.statusTitle}>Motion access denied</Text>
              <Text style={styles.statusBody}>
                Enable motion & orientation for this site in browser settings, then try again.
              </Text>
              <Pressable onPress={onStart} style={styles.primaryBtn} accessibilityRole="button">
                <Text style={styles.primaryBtnText}>Try again</Text>
              </Pressable>
              <Pressable
                onPress={onBackPress}
                style={[styles.secondaryBtn, styles.spacedBtn]}
                accessibilityRole="button"
              >
                <Text style={styles.secondaryBtnText}>Back</Text>
              </Pressable>
            </HabitGlassCard>
          </View>
        ) : null}

        {phase === 'idle' && permission !== 'unsupported' && permission !== 'denied' ? (
          <View style={styles.centerBlock}>
            <Text style={styles.idleKicker}>READY</Text>
            <Text style={styles.idleTitle}>Begin when you mean to walk</Text>
            <Text style={styles.idleBody}>
              Choose a soft goal, then start. We learn your pace and adapt to pocket or hand. Best
              accuracy in a pocket; hand works when you walk naturally. Keep this screen open.
            </Text>
            <Text style={styles.durationLabel}>Walk length</Text>
            <WalkDurationPicker
              valueMin={targetMinutes}
              onChange={setTargetMinutes}
              recommendedMin={routeTarget && routeTarget > 0 ? routeTarget : DEFAULT_TARGET_MIN}
            />
            <Pressable
              onPress={onStart}
              style={({ pressed }) => [styles.startPlayOuter, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Start walking session"
            >
              <View style={styles.startPlayInner}>
                <Icon name="play" size={32} color="#FFFFFF" style={styles.startPlayNudge} />
              </View>
            </Pressable>
            <Text style={styles.startHint}>Tap to start · {targetMinutes} min goal</Text>
            {resetCtx ? (
              <ResetFlowNextButton
                onPress={handleResetNext}
                label={resetCtx.canGoNext ? 'Next session' : 'Finish flow'}
                style={styles.nextSessionInline}
              />
            ) : null}
          </View>
        ) : null}

        {running ? (
          <View style={styles.live}>
            <WalkFullscreenTimer
              elapsedMs={elapsedMs}
              label={calibrating ? 'Learning pace' : phase === 'paused' ? 'Paused' : 'Walking'}
              paused={phase === 'paused'}
              targetMinutes={targetMinutes}
            />

            <LinearGradient
              colors={['transparent', 'rgba(255, 251, 246, 0.28)', 'rgba(255, 251, 246, 0.55)']}
              locations={[0, 0.45, 1]}
              style={styles.controlsFade}
              pointerEvents="none"
            />

            <View style={styles.dock} pointerEvents="box-none">
              {bgPaused ? (
                <View style={styles.banner}>
                  <Text style={styles.bannerText}>Paused — app was in the background</Text>
                </View>
              ) : null}

              {qualityMessage ? (
                <View style={styles.qualityBanner}>
                  <Text style={styles.qualityText}>{qualityMessage}</Text>
                </View>
              ) : null}

              <View style={styles.metricsGlass}>
                <View style={styles.dockMetric}>
                  <Text style={styles.dockValue}>{steps.toLocaleString()}</Text>
                  <Text style={styles.dockLabel}>Steps</Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.dockMetric}>
                  <Text style={styles.dockValue}>{cadence || '—'}</Text>
                  <Text style={styles.dockLabel}>Cadence</Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.dockMetric}>
                  <Text style={styles.dockValue}>{distanceKm.toFixed(2)}</Text>
                  <Text style={styles.dockLabel}>Km</Text>
                </View>
              </View>

              <WalkSessionControls
                paused={phase === 'paused'}
                onTogglePlay={onTogglePlay}
                onEnd={onEndPress}
              />
              <Text style={styles.keepOpen}>
                {calibrating
                  ? `Learning pace · ${carryMode === 'unknown' ? 'detecting hold' : carryMode}`
                  : `${sensorLabel}${
                      carryMode !== 'unknown' ? ` · ${carryMode}` : ''
                    } · keep screen open`}
              </Text>
            </View>
            {resetCtx ? (
              <ResetFlowNextButton
                floating
                onPress={handleResetNext}
                label={resetCtx.canGoNext ? 'Next session' : 'Finish flow'}
                style={styles.nextSessionLive}
              />
            ) : null}
          </View>
        ) : null}

        {phase === 'ended' && summary ? (
          <View style={styles.centerBlock}>
            <Text style={styles.idleKicker}>SESSION SAVED</Text>
            <Text style={styles.idleTitle}>Walk complete</Text>
            <HabitGlassCard style={styles.summaryCard} accentEdge>
              <SummaryRow label="Duration" value={formatElapsed(summary.elapsedMs)} />
              <SummaryRow label="Estimated steps" value={summary.steps.toLocaleString()} />
              <SummaryRow
                label="Estimated distance"
                value={`${summary.distanceKm.toFixed(2)} km`}
              />
              <SummaryRow
                label="Avg cadence"
                value={summary.cadence ? `${summary.cadence} / min` : '—'}
              />
              <SummaryRow
                label="Confidence"
                value={`${confidenceLabel(summary.confidence)} · ${summary.source}`}
              />
            </HabitGlassCard>
            <Pressable
              onPress={continueAfterWalk}
              style={({ pressed }) => [styles.doneBtn, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.doneBtnText}>
                {resetCtx?.canGoNext ? 'Next step' : resetCtx ? 'Finish' : 'Done'}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </SafeAreaView>

      {confirm ? (
        <View style={styles.confirmOverlay}>
          <Pressable style={styles.confirmBackdrop} onPress={() => setConfirm(null)} />
          <HabitGlassCard style={styles.confirmCard} accentEdge>
            <Text style={styles.confirmTitle}>
              {confirm === 'leave' ? 'Leave this walk?' : 'End this walk?'}
            </Text>
            <Text style={styles.confirmBody}>
              {confirm === 'leave'
                ? 'Your current session will be discarded.'
                : 'Sessions under one minute are discarded so Progress stays intentional.'}
            </Text>
            <Pressable
              onPress={() => setConfirm(null)}
              style={styles.primaryBtn}
              accessibilityRole="button"
            >
              <Text style={styles.primaryBtnText}>
                {confirm === 'leave' ? 'Stay' : 'Keep walking'}
              </Text>
            </Pressable>
            <Pressable
              onPress={discardAndLeave}
              style={[styles.secondaryBtn, styles.spacedBtn, styles.dangerBtn]}
              accessibilityRole="button"
            >
              <Text style={styles.dangerBtnText}>{confirm === 'leave' ? 'Leave' : 'Discard'}</Text>
            </Pressable>
          </HabitGlassCard>
        </View>
      ) : null}
    </View>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#E8E0D4' },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 4,
    zIndex: 2,
  },
  liveHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  liveHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    ...PraaniTheme.shadowCard,
  },
  metaPillText: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: BreatheSessionTheme.textMuted,
    letterSpacing: 0.2,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    ...PraaniTheme.shadowCard,
  },
  closePressed: { opacity: 0.75 },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: BreatheSessionTheme.text,
  },
  headerSpacer: { width: 44 },
  centerBlock: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 40,
  },
  idleKicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: HabitTheme.accent,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  idleTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 30,
    color: HabitTheme.text,
    letterSpacing: -0.6,
    marginBottom: 12,
    alignSelf: 'stretch',
  },
  idleBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HabitTheme.textMuted,
    lineHeight: 22,
    marginBottom: 20,
    alignSelf: 'stretch',
  },
  durationLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    letterSpacing: 0.8,
    color: BreatheSessionTheme.textMuted,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  startPlayOuter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginTop: 36,
    backgroundColor: WALK_ACCENT,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: PraaniTheme.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.22,
        shadowRadius: 18,
      },
      android: { elevation: 6 },
      web: { boxShadow: '0 10px 28px rgba(46, 94, 78, 0.22)' },
      default: {},
    }),
  },
  startPlayInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startPlayNudge: { marginLeft: 4 },
  startHint: {
    marginTop: 16,
    marginBottom: 8,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: BreatheSessionTheme.textMuted,
    letterSpacing: 0.3,
  },
  pressed: { opacity: 0.9 },
  statusCard: { padding: 22, alignSelf: 'stretch' },
  statusTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    color: HabitTheme.text,
    marginBottom: 10,
  },
  statusBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    lineHeight: 21,
    marginBottom: 18,
  },
  primaryBtn: {
    backgroundColor: WALK_ACCENT,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  doneBtn: {
    alignSelf: 'stretch',
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 4,
    backgroundColor: WALK_ACCENT,
    paddingVertical: 16,
    alignItems: 'center',
  },
  doneBtnInner: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  doneBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: HabitTheme.cardBorderStrong,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HabitTheme.text,
  },
  spacedBtn: { marginTop: 10 },
  dangerBtn: {
    borderColor: 'rgba(244,178,62,0.45)',
    backgroundColor: 'rgba(244,178,62,0.1)',
  },
  dangerBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: WALK_WARNING_TEXT,
  },
  live: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  controlsFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 220,
    zIndex: 3,
  },
  banner: {
    backgroundColor: WALK_WARNING_BG,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: WALK_WARNING_BORDER,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  bannerText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: WALK_WARNING_TEXT,
    textAlign: 'center',
  },
  qualityBanner: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  qualityText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.primary,
    textAlign: 'center',
  },
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 5,
    paddingBottom: Platform.OS === 'ios' ? 28 : 18,
    paddingTop: 8,
    paddingHorizontal: 20,
  },
  metricsGlass: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 18,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    ...PraaniTheme.shadowCard,
  },
  dockMetric: {
    flex: 1,
    alignItems: 'center',
  },
  metricDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    backgroundColor: PraaniTheme.border,
  },
  dockValue: {
    fontFamily: NumericFonts.bold,
    fontSize: 22,
    color: BreatheSessionTheme.text,
    letterSpacing: -0.5,
  },
  dockLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 10,
    color: BreatheSessionTheme.textMuted,
    marginTop: 3,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  keepOpen: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: BreatheSessionTheme.textSoft,
    textAlign: 'center',
    marginTop: 14,
  },
  nextSessionInline: {
    alignSelf: 'flex-end',
    marginTop: 16,
    marginRight: 4,
  },
  nextSessionLive: {
    bottom: Platform.OS === 'ios' ? 108 : 96,
  },
  summaryCard: { padding: 18, marginBottom: 20, alignSelf: 'stretch' },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: HabitTheme.hairline,
  },
  summaryLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
  },
  summaryValue: {
    fontFamily: NumericFonts.bold,
    fontSize: 14,
    color: HabitTheme.text,
  },
  confirmOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  confirmBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  confirmCard: {
    padding: 22,
    zIndex: 2,
  },
  confirmTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    color: HabitTheme.text,
    marginBottom: 8,
  },
  confirmBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    lineHeight: 20,
    marginBottom: 12,
  },
})
