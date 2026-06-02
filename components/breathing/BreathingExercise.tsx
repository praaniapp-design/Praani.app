import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Animated,
  Dimensions,
  Easing,
  Platform,
  Pressable,
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
} from 'react-native'
import { Audio } from 'expo-av'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { BreathHybridOrb } from '../medito/BreathHybridOrb'
import { BreatheSessionDurationPicker } from './BreatheSessionDurationPicker'
import { HomeFonts } from '../../constants/HomeTypography'
import { BreatheSessionTheme } from '../../constants/BreatheSessionTheme'
import { getSuggestedNextTechnique } from '../../data/breathingTechniques'
import type { BreathingTechnique } from '../../data/breathingTechniques'
import { buildStepsMetadata } from '../../data/breathingStepMetadata'
import type { StepMetadata } from '../../data/breathingStepMetadata'

export type { StepMetadata } from '../../data/breathingStepMetadata'
export { buildStepsMetadata } from '../../data/breathingStepMetadata'

const { width: SCREEN_WIDTH } = Dimensions.get('window')
const ORB_SIZE = Math.min(SCREEN_WIDTH * 0.58, 280)

const MOUNT_ANIMATION_DURATION = 400
const PHASE_TRANSITION_MS = 2000
const PHASE_EASE = Easing.inOut(Easing.cubic)

const formatTimer = (s: number) => {
  const m = Math.floor(s / 60)
  const rs = s % 60
  return `${m}:${rs < 10 ? '0' : ''}${rs}`
}

type PhaseTarget = 0 | 1 | 2 | 3 | 4

function resolvePhaseTarget(
  step: StepMetadata | undefined,
  stepIndex: number,
  activeSteps: StepMetadata[],
  isPaused: boolean,
  isComplete: boolean
): PhaseTarget {
  if (isComplete || isPaused || !step) return 0
  if (step.id === 'inhale') return 1
  if (step.id === 'exhale') return 3
  if (step.id === 'hold') {
    const exhaleIdx = activeSteps.findIndex((s) => s.id === 'exhale')
    return exhaleIdx > stepIndex ? 2 : 4
  }
  return 0
}

const EASE_INHALE = Easing.bezier(0.25, 0.46, 0.45, 0.94)
const EASE_EXHALE = Easing.bezier(0.55, 0.06, 0.68, 0.19)

type Props = {
  technique: BreathingTechnique
  initialDurationSec?: number
  onSessionComplete?: () => void
  onStartSuggested?: (techniqueId: string) => void
  continueLabel?: string
}

export const BreathingExercise: React.FC<Props> = ({
  technique,
  initialDurationSec,
  onSessionComplete,
  onStartSuggested,
  continueLabel,
}) => {
  const defaultSec = initialDurationSec ?? technique.defaultDurationSec
  const [durationSec, setDurationSec] = useState(defaultSec)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState(0)
  const [completedBreaths, setCompletedBreaths] = useState(0)
  const [audioReady, setAudioReady] = useState(false)
  const exerciseAnimVal = useRef(new Animated.Value(0)).current
  const phaseAnim = useRef(new Animated.Value(0)).current
  const mountAnimationValue = useRef(new Animated.Value(0)).current
  const playBtnScale = useRef(new Animated.Value(1)).current
  const stopLoopRef = useRef<(() => void) | null>(null)
  const isPausedRef = useRef(false)
  const phaseTickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const soundsRef = useRef<{
    inhale?: Audio.Sound
    exhale?: Audio.Sound
    hold?: Audio.Sound
  }>({})

  const allSteps = useMemo(
    () => buildStepsMetadata(technique.steps, technique.stepLabels, technique.stepAudioIds),
    [technique.id, technique.steps, technique.stepLabels, technique.stepAudioIds]
  )
  const activeSteps = useMemo(() => allSteps.filter((s) => !s.skipped), [allSteps])
  const currentStep = activeSteps[currentStepIndex] ?? activeSteps[0]
  const suggestedNext = useMemo(() => getSuggestedNextTechnique(technique.id), [technique.id])

  const progress = durationSec > 0 ? Math.min(1, elapsedTime / durationSec) : 0
  const durationLocked = !isPaused && elapsedTime > 0 && !isComplete
  const phaseDisplay = isComplete ? 'Complete' : currentStep?.label || ''

  const phaseLabelColor = phaseAnim.interpolate({
    inputRange: [...BreatheSessionTheme.phaseInput],
    outputRange: [...BreatheSessionTheme.phaseLabel],
  })

  const screenBackground = phaseAnim.interpolate({
    inputRange: [...BreatheSessionTheme.phaseInput],
    outputRange: [...BreatheSessionTheme.phaseBg],
  })

  useEffect(() => {
    Animated.timing(mountAnimationValue, {
      toValue: 1,
      duration: MOUNT_ANIMATION_DURATION,
      useNativeDriver: true,
    }).start()
  }, [mountAnimationValue])

  useEffect(() => {
    if (isPaused || isComplete || elapsedTime >= durationSec) return
    const interval = setInterval(() => {
      setElapsedTime((prev) => {
        const next = prev + 1
        if (next >= durationSec) {
          setIsComplete(true)
          setIsPaused(true)
        }
        return next
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [isPaused, isComplete, elapsedTime, durationSec])

  useEffect(() => {
    if (!currentStep || isPaused || isComplete) {
      if (phaseTickRef.current) clearInterval(phaseTickRef.current)
      phaseTickRef.current = null
      return
    }
    const sec = Math.max(1, Math.ceil(currentStep.duration / 1000))
    setPhaseSecondsLeft(sec)
    if (phaseTickRef.current) clearInterval(phaseTickRef.current)
    phaseTickRef.current = setInterval(() => {
      setPhaseSecondsLeft((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => {
      if (phaseTickRef.current) clearInterval(phaseTickRef.current)
      phaseTickRef.current = null
    }
  }, [currentStepIndex, currentStep?.duration, isPaused, isComplete, technique.id])

  useEffect(() => {
    const target = resolvePhaseTarget(
      currentStep,
      currentStepIndex,
      activeSteps,
      isPaused,
      isComplete
    )
    Animated.timing(phaseAnim, {
      toValue: target,
      duration: PHASE_TRANSITION_MS,
      easing: PHASE_EASE,
      useNativeDriver: false,
    }).start()
  }, [currentStepIndex, currentStep?.id, isPaused, isComplete, activeSteps, phaseAnim])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { sound: inhale } = await Audio.Sound.createAsync(
          require('../../assets/audio/laurainhale.mp3')
        )
        const { sound: exhale } = await Audio.Sound.createAsync(
          require('../../assets/audio/lauraexhale.mp3')
        )
        const { sound: hold } = await Audio.Sound.createAsync(
          require('../../assets/audio/laurahold.mp3')
        )
        if (!mounted) {
          await inhale.unloadAsync()
          await exhale.unloadAsync()
          await hold.unloadAsync()
          return
        }
        soundsRef.current = { inhale, exhale, hold }
        setAudioReady(true)
      } catch {
        if (__DEV__) console.warn('Breathing audio not loaded')
        setAudioReady(true)
      }
    })()
    return () => {
      mounted = false
      soundsRef.current.inhale?.unloadAsync()
      soundsRef.current.exhale?.unloadAsync()
      soundsRef.current.hold?.unloadAsync()
      soundsRef.current = {}
    }
  }, [])

  useEffect(() => {
    isPausedRef.current = isPaused
  }, [isPaused])

  useEffect(() => {
    if (!audioReady || isPaused || isComplete) {
      stopLoopRef.current?.()
      stopLoopRef.current = null
      return
    }

    stopLoopRef.current?.()
    exerciseAnimVal.setValue(0)
    setCurrentStepIndex(0)
    setCompletedBreaths(0)

    const playStepSound = (step: StepMetadata) => {
      Vibration.vibrate(100)
      if (!step.audioId) return
      const sound = soundsRef.current[step.audioId]
      sound?.playFromPositionAsync(0).catch(() => {})
    }

    const animateStep = (
      toValue: number,
      duration: number,
      easing: (value: number) => number = Easing.linear
    ) =>
      Animated.timing(exerciseAnimVal, {
        toValue,
        duration,
        easing,
        useNativeDriver: true,
      })

    const createStepAnimations = () =>
      activeSteps.map((x) => {
        const toValue =
          x.id === 'inhale'
            ? 1
            : x.id === 'exhale'
            ? 0
            : x.id === 'hold' &&
              activeSteps.findIndex((s) => s.id === 'exhale') > activeSteps.indexOf(x)
            ? 1
            : 0
        const easing =
          x.id === 'inhale' ? EASE_INHALE : x.id === 'exhale' ? EASE_EXHALE : Easing.linear
        return animateStep(toValue, x.duration, easing)
      })

    let animations = createStepAnimations()
    let stepIndex = 0
    let isStopped = false

    const runStep = () => {
      if (isStopped || isPausedRef.current || !animations[stepIndex]) return

      const step = activeSteps[stepIndex]
      setCurrentStepIndex(stepIndex)
      playStepSound(step)

      animations[stepIndex].start(({ finished }) => {
        if (!finished || isStopped || isPausedRef.current) return
        stepIndex += 1
        if (stepIndex >= animations.length) {
          setCompletedBreaths((n) => n + 1)
          stepIndex = 0
          animations = createStepAnimations()
        }
        runStep()
      })
    }

    runStep()

    stopLoopRef.current = () => {
      isStopped = true
      animations.forEach((a) => a.stop())
    }

    return () => {
      stopLoopRef.current?.()
      stopLoopRef.current = null
    }
  }, [audioReady, isPaused, isComplete, technique.id, activeSteps, exerciseAnimVal])

  const handlePlayPause = () => {
    if (isComplete) {
      setElapsedTime(0)
      setIsComplete(false)
      setIsPaused(false)
      setCompletedBreaths(0)
      return
    }
    setIsPaused((p) => !p)
  }

  const handleDurationChange = (sec: number) => {
    setDurationSec(sec)
    if (elapsedTime >= sec) {
      setElapsedTime(sec)
      setIsComplete(true)
      setIsPaused(true)
    } else {
      setIsComplete(false)
    }
  }

  const animatePlayPressIn = () => {
    Animated.spring(playBtnScale, {
      toValue: 0.92,
      useNativeDriver: true,
      friction: 6,
      tension: 200,
    }).start()
  }

  const animatePlayPressOut = () => {
    Animated.spring(playBtnScale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 5,
      tension: 180,
    }).start()
  }

  const breathLabel = completedBreaths === 1 ? '1 breath' : `${completedBreaths} breaths`

  const renderPhaseText = () => (
    <View style={styles.phaseTextBlock} pointerEvents="none">
      <Animated.Text style={[styles.phaseLabel, { color: phaseLabelColor }]}>
        {phaseDisplay.toUpperCase()}
      </Animated.Text>
      <Text style={styles.phaseCountdown}>{phaseSecondsLeft}</Text>
    </View>
  )

  const renderStage = () => {
    if (isComplete) {
      return (
        <View style={styles.stageContent}>
          <BreathHybridOrb
            size={ORB_SIZE}
            isPlaying
            petalColor={BreatheSessionTheme.phasePetal[1]}
            orbColor={BreatheSessionTheme.orbColor[1]}
            glowColor={BreatheSessionTheme.orbGlow[1]}
            rippleColor={BreatheSessionTheme.rippleColor[1]}
          />
        </View>
      )
    }

    return (
      <View style={styles.stageContent}>
        <BreathHybridOrb size={ORB_SIZE} animValue={exerciseAnimVal} phaseAnim={phaseAnim}>
          {renderPhaseText()}
        </BreathHybridOrb>
      </View>
    )
  }

  const renderFloatingControls = () => {
    if (isComplete) {
      return (
        <View style={styles.hudContent}>
          <Text style={styles.completeTitle}>Session complete</Text>
          <Text style={styles.completeStats}>
            {breathLabel} · {formatTimer(elapsedTime)}
          </Text>
          <Pressable onPress={handlePlayPause} style={styles.playBtnOuter}>
            <LinearGradient
              colors={[...BreatheSessionTheme.playGradient]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.playBtnInner}
            >
              <Ionicons name="refresh" size={26} color="#fff" />
            </LinearGradient>
          </Pressable>
          {onSessionComplete ? (
            <TouchableOpacity onPress={onSessionComplete} hitSlop={8}>
              <Text style={styles.doneLink}>{continueLabel ?? 'Done'}</Text>
            </TouchableOpacity>
          ) : null}
          {suggestedNext && onStartSuggested ? (
            <TouchableOpacity
              style={styles.suggestBtn}
              onPress={() => onStartSuggested(suggestedNext.id)}
            >
              <Text style={styles.suggestBtnText}>Try: {suggestedNext.name}</Text>
              <Ionicons name="arrow-forward" size={14} color={BreatheSessionTheme.textSoft} />
            </TouchableOpacity>
          ) : null}
        </View>
      )
    }

    return (
      <View style={styles.hudContent}>
        <Pressable
          onPress={handlePlayPause}
          onPressIn={animatePlayPressIn}
          onPressOut={animatePlayPressOut}
          accessibilityLabel={isPaused ? 'Resume' : 'Pause'}
          style={styles.playBtnOuter}
        >
          <Animated.View
            style={[styles.playBtnScaleWrap, { transform: [{ scale: playBtnScale }] }]}
          >
            <LinearGradient
              colors={[...BreatheSessionTheme.playGradient]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.playBtnInner}
            >
              <Ionicons
                name={isPaused ? 'play' : 'pause'}
                size={28}
                color="#fff"
                style={isPaused ? styles.playNudge : undefined}
              />
            </LinearGradient>
          </Animated.View>
        </Pressable>

        <BreatheSessionDurationPicker
          valueSec={durationSec}
          onChange={handleDurationChange}
          disabled={durationLocked}
          defaultDurationSec={technique.defaultDurationSec}
          compact
        />
      </View>
    )
  }

  return (
    <Animated.View style={[styles.container, { opacity: mountAnimationValue }]}>
      {isComplete ? (
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: BreatheSessionTheme.bgComplete }]}
          pointerEvents="none"
        />
      ) : (
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: screenBackground }]}
          pointerEvents="none"
        />
      )}

      <View style={styles.progressLineWrap} pointerEvents="none">
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress * 100}%` },
              progress > 0 && styles.progressFillGlow,
            ]}
          />
        </View>
      </View>

      {!isComplete ? (
        <View style={styles.metaPill} pointerEvents="none">
          <Text style={styles.metaPillText}>
            {formatTimer(elapsedTime)} · {breathLabel}
          </Text>
        </View>
      ) : null}

      <View style={styles.stage}>{renderStage()}</View>

      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.55)']}
        locations={[0, 0.5, 1]}
        style={styles.controlsFade}
        pointerEvents="none"
      />

      <View style={styles.controlsOverlay}>{renderFloatingControls()}</View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BreatheSessionTheme.bg,
  },
  progressLineWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
  },
  metaPill: {
    position: 'absolute',
    top: 8,
    right: 16,
    zIndex: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  metaPillText: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: BreatheSessionTheme.textMuted,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.2,
  },
  stage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 110,
  },
  controlsFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 120,
    zIndex: 3,
  },
  controlsOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 4,
    paddingBottom: Platform.OS === 'ios' ? 28 : 20,
    paddingHorizontal: 28,
  },
  hudContent: {
    alignItems: 'center',
    gap: 12,
  },
  playBtnOuter: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: BreatheSessionTheme.accentTeal,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 14,
      },
      android: { elevation: 8 },
      web: { boxShadow: '0 8px 28px rgba(0, 194, 160, 0.35)' },
      default: {},
    }),
  },
  playBtnScaleWrap: {
    width: '100%',
    height: '100%',
  },
  playBtnInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseTextBlock: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    letterSpacing: 3,
    marginBottom: 2,
  },
  phaseCountdown: {
    fontFamily: HomeFonts.regular,
    fontSize: 64,
    color: BreatheSessionTheme.text,
    fontVariant: ['tabular-nums'],
    letterSpacing: -2,
    lineHeight: 68,
    ...Platform.select({
      web: {
        textShadow: '0 2px 16px rgba(0,0,0,0.45)',
      },
      default: {},
    }),
  },
  progressTrack: {
    height: 2,
    backgroundColor: BreatheSessionTheme.progressTrack,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: BreatheSessionTheme.progressFill,
  },
  progressFillGlow: {
    ...Platform.select({
      web: { boxShadow: `0 0 10px ${BreatheSessionTheme.progressGlow}` },
      default: {},
    }),
  },
  playNudge: { marginLeft: 3 },
  completeTitle: {
    fontFamily: HomeFonts.regular,
    fontSize: 22,
    color: BreatheSessionTheme.text,
    letterSpacing: -0.3,
  },
  completeStats: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: BreatheSessionTheme.accentTeal,
  },
  doneLink: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: BreatheSessionTheme.textMuted,
    paddingVertical: 4,
  },
  suggestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  suggestBtnText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: BreatheSessionTheme.textMuted,
  },
})
