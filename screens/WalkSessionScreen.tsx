import * as Haptics from 'expo-haptics'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppState, Platform, StyleSheet, View } from 'react-native'
import type { AppStateStatus } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { Icon } from '../components/ui/Icon'
import { WalkDurationPicker } from '../components/walk/WalkDurationPicker'
import { Atmosphere, Button, Glass, PressScale, Sphere, Text as DsText } from '../components/ds'
import Theme from '../constants/night/theme'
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

const DEFAULT_TARGET_MIN = 10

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
  const [, setCarryMode] = useState<CarryMode>('unknown')
  const [confidence, setConfidence] = useState(0.5)
  const [, setSensorLabel] = useState('Device motion')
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

  const phaseWord = calibrating ? 'Learning your pace' : phase === 'paused' ? 'Paused' : 'Walking'
  const goalMs = targetMinutes * 60000
  const progress = goalMs > 0 ? Math.min(1, elapsedMs / goalMs) : 0
  const idleOk = phase === 'idle' && permission !== 'unsupported' && permission !== 'denied'

  return (
    <View style={styles.root}>
      <Atmosphere />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.header}>
          <PressScale
            onPress={onBackPress}
            accessibilityLabel={running ? 'Leave walk' : 'Back'}
            style={styles.iconBtn}
          >
            <Icon
              name={running ? 'close' : 'chevron-back'}
              size={24}
              color={Theme.color.textPrimary}
            />
          </PressScale>
          {running ? (
            <DsText variant="caption" tone="secondary">
              {steps.toLocaleString()} steps
            </DsText>
          ) : null}
        </View>

        {permission === 'unsupported' || permission === 'denied' ? (
          <View style={styles.center}>
            <DsText variant="title" style={styles.c}>
              {permission === 'denied' ? 'Motion access is off' : 'Motion not available'}
            </DsText>
            <DsText variant="body" tone="secondary" style={[styles.c, styles.sub]}>
              {permission === 'denied'
                ? 'Turn on motion and orientation for this site in your browser settings, then try again.'
                : 'Walk tracking needs a phone with motion sensors. Open Praani on your phone to start.'}
            </DsText>
            <View style={styles.actions}>
              {permission === 'denied' ? <Button label="Try again" onPress={onStart} /> : null}
              <Button label="Back" kind="quiet" onPress={onBackPress} />
            </View>
          </View>
        ) : null}

        {idleOk ? (
          <View style={styles.center}>
            <Sphere size={120} />
            <DsText variant="eyebrow" tone="secondary" style={styles.c}>
              WALK
            </DsText>
            <DsText variant="display" style={[styles.c, styles.h]}>
              How long?
            </DsText>
            <DsText variant="body" tone="secondary" style={[styles.c, styles.sub]}>
              Phone in your pocket. Keep this screen open.
            </DsText>
            <View style={styles.picker}>
              <WalkDurationPicker
                valueMin={targetMinutes}
                onChange={setTargetMinutes}
                recommendedMin={routeTarget && routeTarget > 0 ? routeTarget : DEFAULT_TARGET_MIN}
              />
            </View>
            <View style={styles.actions}>
              <Button label="Start walk" meta={`${targetMinutes} min`} play onPress={onStart} />
              {resetCtx ? (
                <Button
                  kind="quiet"
                  label={resetCtx.canGoNext ? 'Next session' : 'Finish flow'}
                  onPress={handleResetNext}
                />
              ) : null}
            </View>
          </View>
        ) : null}

        {running ? (
          <View style={styles.live}>
            <View style={styles.center}>
              <DsText variant="eyebrow" tone="secondary" style={styles.c}>
                {phaseWord.toUpperCase()}
              </DsText>
              <DsText variant="price" style={[styles.c, styles.clock]}>
                {formatElapsed(elapsedMs)}
              </DsText>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
              </View>
              <DsText variant="caption" tone="secondary" style={styles.c}>
                {`${targetMinutes} min goal`}
              </DsText>
              {bgPaused ? (
                <DsText variant="caption" tone="warm" style={[styles.c, styles.note]}>
                  Paused while the app was in the background
                </DsText>
              ) : qualityMessage ? (
                <DsText variant="caption" tone="warm" style={[styles.c, styles.note]}>
                  {qualityMessage}
                </DsText>
              ) : null}
            </View>
            <Glass radius={24} style={styles.metrics}>
              <Metric value={steps.toLocaleString()} label="Steps" />
              <Metric value={cadence ? String(cadence) : '—'} label="Per min" />
              <Metric value={distanceKm.toFixed(2)} label="Km" />
            </Glass>
            <View style={styles.transport}>
              <PressScale onPress={onEndPress} accessibilityLabel="End walk" style={styles.sideBtn}>
                <Icon name="stop" size={20} color={Theme.color.textPrimary} />
              </PressScale>
              <PressScale
                onPress={onTogglePlay}
                accessibilityLabel={phase === 'paused' ? 'Resume walk' : 'Pause walk'}
                style={styles.mainBtn}
              >
                <Icon
                  name={phase === 'paused' ? 'play' : 'pause'}
                  size={32}
                  color={Theme.color.onAccent}
                />
              </PressScale>
              <View style={styles.sideBtn} />
            </View>
            {resetCtx ? (
              <Button
                kind="quiet"
                label={resetCtx.canGoNext ? 'Next session' : 'Finish flow'}
                onPress={handleResetNext}
              />
            ) : null}
          </View>
        ) : null}

        {phase === 'ended' && summary ? (
          <View style={styles.center}>
            <Sphere size={110} />
            <DsText variant="eyebrow" tone="secondary" style={styles.c}>
              WALK SAVED
            </DsText>
            <DsText variant="display" style={[styles.c, styles.h, styles.num]}>
              {formatElapsed(summary.elapsedMs)}
            </DsText>
            <Glass radius={24} style={styles.metrics}>
              <Metric value={summary.steps.toLocaleString()} label="Steps" />
              <Metric value={summary.cadence ? String(summary.cadence) : '—'} label="Per min" />
              <Metric value={summary.distanceKm.toFixed(2)} label="Km" />
            </Glass>
            <DsText variant="caption" tone="secondary" style={[styles.c, styles.note]}>
              {`Estimated from your phone's motion sensors. Confidence: ${confidenceLabel(
                summary.confidence
              ).toLowerCase()}.`}
            </DsText>
            <View style={styles.actions}>
              <Button
                label={resetCtx?.canGoNext ? 'Next step' : resetCtx ? 'Finish' : 'Done'}
                onPress={continueAfterWalk}
              />
            </View>
          </View>
        ) : null}
      </SafeAreaView>

      {confirm ? (
        <View style={styles.overlay}>
          <PressScale
            onPress={() => setConfirm(null)}
            accessibilityLabel="Dismiss"
            style={StyleSheet.absoluteFill}
          >
            <View style={StyleSheet.absoluteFill} />
          </PressScale>
          <Glass radius={28} style={styles.sheet}>
            <DsText variant="heading" style={styles.c}>
              {confirm === 'leave' ? 'Leave this walk?' : 'End this walk?'}
            </DsText>
            <DsText variant="body" tone="secondary" style={[styles.c, styles.sub]}>
              {confirm === 'leave'
                ? 'This session will be discarded.'
                : 'Walks under one minute are not saved.'}
            </DsText>
            <View style={styles.actions}>
              <Button
                label={confirm === 'leave' ? 'Stay' : 'Keep walking'}
                onPress={() => setConfirm(null)}
              />
              <Button
                kind="quiet"
                label={confirm === 'leave' ? 'Leave' : 'Discard'}
                onPress={discardAndLeave}
              />
            </View>
          </Glass>
        </View>
      ) : null}
    </View>
  )
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.metric}>
      <DsText variant="heading" style={[styles.c, styles.num]}>
        {value}
      </DsText>
      <DsText variant="caption" tone="secondary" style={styles.c}>
        {label}
      </DsText>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Theme.color.bg },
  safe: { flex: 1, paddingHorizontal: 24 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    marginTop: 8,
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -10,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  live: { flex: 1, paddingBottom: 16 },
  c: { textAlign: 'center' },
  h: { marginTop: 8 },
  sub: { marginTop: 12, maxWidth: 320 },
  picker: { marginTop: 24, width: '100%' },
  actions: { alignSelf: 'stretch', gap: 8, marginTop: 32 },
  clock: { fontFamily: Theme.fonts.textMedium, fontSize: 64, lineHeight: 72, marginTop: 8 },
  track: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(238,243,238,0.14)',
    marginTop: 28,
    marginBottom: 10,
    overflow: 'hidden',
  },
  fill: { height: 4, backgroundColor: Theme.color.accent },
  note: { marginTop: 16, maxWidth: 300 },
  metrics: { flexDirection: 'row', alignSelf: 'stretch', paddingVertical: 18, marginTop: 24 },
  metric: { flex: 1, gap: 2 },
  num: { fontFamily: Theme.fonts.textMedium, fontSize: 24 },
  transport: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginTop: 28,
    marginBottom: 8,
  },
  sideBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20,35,29,0.62)',
    borderWidth: 1,
    borderColor: Theme.color.border,
  },
  mainBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Theme.color.accent,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Theme.color.scrim,
    justifyContent: 'flex-end',
    padding: 24,
  },
  sheet: { padding: 24 },
})
