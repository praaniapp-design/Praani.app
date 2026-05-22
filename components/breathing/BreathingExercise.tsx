import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Animated,
  Image,
  Platform,
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
} from 'react-native'
import { Audio } from 'expo-av'
import { BlurView } from 'expo-blur'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { BreathPetalRing } from '../medito/BreathPetalRing'
import { BreatheSessionDurationPicker } from './BreatheSessionDurationPicker'
import { HomeFonts } from '../../constants/HomeTypography'
import { BreatheSessionTheme } from '../../constants/BreatheSessionTheme'
import { BREATHE_IMAGES, estimateBreathsInSession } from '../../data/breathingTechniques'
import type { BreathingTechnique } from '../../data/breathingTechniques'

const MOUNT_ANIMATION_DURATION = 400
const RING_SIZE = 200

export type StepMetadata = {
  id: 'inhale' | 'exhale' | 'hold'
  duration: number
  label: string
  skipped: boolean
}

const DEFAULT_LABELS = ['Inhale', 'Hold', 'Exhale', 'Hold'] as const

export function buildStepsMetadata(
  steps: [number, number, number, number],
  stepLabels?: [string, string, string, string]
): StepMetadata[] {
  const labels = stepLabels ?? [...DEFAULT_LABELS]
  return [
    { id: 'inhale', duration: steps[0], label: labels[0] || 'Inhale', skipped: steps[0] === 0 },
    { id: 'hold', duration: steps[1], label: labels[1] || 'Hold', skipped: steps[1] === 0 },
    { id: 'exhale', duration: steps[2], label: labels[2] || 'Exhale', skipped: steps[2] === 0 },
    { id: 'hold', duration: steps[3], label: labels[3] || 'Hold', skipped: steps[3] === 0 },
  ]
}

const formatTimer = (s: number) => {
  const m = Math.floor(s / 60)
  const rs = s % 60
  return `${m}:${rs < 10 ? '0' : ''}${rs}`
}

const animate = (val: Animated.Value, config: { toValue: number; duration: number }) =>
  Animated.timing(val, { useNativeDriver: true, ...config })

type Props = {
  technique: BreathingTechnique
  initialDurationSec?: number
  onSessionComplete?: () => void
  continueLabel?: string
}

export const BreathingExercise: React.FC<Props> = ({
  technique,
  initialDurationSec,
  onSessionComplete,
  continueLabel,
}) => {
  const defaultSec = initialDurationSec ?? technique.defaultDurationSec
  const [durationSec, setDurationSec] = useState(defaultSec)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [audioReady, setAudioReady] = useState(false)

  const exerciseAnimVal = useRef(new Animated.Value(0)).current
  const mountAnimationValue = useRef(new Animated.Value(0)).current
  const stopLoopRef = useRef<(() => void) | null>(null)
  const isPausedRef = useRef(false)
  const soundsRef = useRef<{
    inhale?: Audio.Sound
    exhale?: Audio.Sound
    hold?: Audio.Sound
  }>({})

  const activeSteps = useMemo(
    () => buildStepsMetadata(technique.steps, technique.stepLabels).filter((s) => !s.skipped),
    [technique.id, technique.steps, technique.stepLabels]
  )
  const currentStep = activeSteps[currentStepIndex] ?? activeSteps[0]
  const breathEstimate = useMemo(
    () => estimateBreathsInSession(technique, durationSec),
    [technique, durationSec]
  )
  const progress = durationSec > 0 ? Math.min(1, elapsedTime / durationSec) : 0
  const durationLocked = !isPaused && elapsedTime > 0 && !isComplete
  const phaseDisplay = isComplete ? 'Complete' : currentStep?.label || ''

  useEffect(() => {
    animate(mountAnimationValue, { toValue: 1, duration: MOUNT_ANIMATION_DURATION }).start()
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

    const playStepSound = (step: StepMetadata) => {
      Vibration.vibrate(100)
      const sound = soundsRef.current[step.id]
      sound?.playFromPositionAsync(0).catch(() => {})
    }

    const animateStep = (toValue: number, duration: number) =>
      Animated.timing(exerciseAnimVal, {
        toValue,
        duration,
        useNativeDriver: true,
      })

    const createStepAnimations = () =>
      activeSteps.map((x) =>
        animateStep(
          x.id === 'inhale'
            ? 1
            : x.id === 'exhale'
            ? 0
            : x.id === 'hold' &&
              activeSteps.findIndex((s) => s.id === 'exhale') > activeSteps.indexOf(x)
            ? 1
            : 0,
          x.duration
        )
      )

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

  const dockContent = (
    <View style={styles.dockInner}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      {isComplete ? (
        <View style={styles.completeBlock}>
          <Text style={styles.completeTitle}>Well done</Text>
          {onSessionComplete ? (
            <TouchableOpacity style={styles.primaryBtn} onPress={onSessionComplete}>
              <Text style={styles.primaryBtnText}>{continueLabel ?? 'Done'}</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity style={styles.secondaryBtn} onPress={handlePlayPause}>
            <Text style={styles.secondaryBtnText}>Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.controlRow}>
            <View style={styles.timerCol}>
              <Text style={styles.timerLarge}>{formatTimer(elapsedTime)}</Text>
              <Text style={styles.timerMeta}>
                / {formatTimer(durationSec)} · ~{breathEstimate} breaths
              </Text>
            </View>
            <TouchableOpacity
              style={styles.playBtn}
              onPress={handlePlayPause}
              activeOpacity={0.88}
              accessibilityLabel={isPaused ? 'Resume' : 'Pause'}
            >
              <LinearGradient
                colors={[BreatheSessionTheme.accentTeal, BreatheSessionTheme.accent]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.playGradient}
              >
                <Ionicons
                  name={isPaused ? 'play' : 'pause'}
                  size={28}
                  color="#fff"
                  style={isPaused ? styles.playNudge : undefined}
                />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <BreatheSessionDurationPicker
            valueSec={durationSec}
            onChange={handleDurationChange}
            disabled={durationLocked}
            defaultDurationSec={technique.defaultDurationSec}
          />
        </>
      )}
    </View>
  )

  return (
    <Animated.View style={[styles.container, { opacity: mountAnimationValue }]}>
      <Image source={BREATHE_IMAGES.sessionBg} style={styles.bgImage} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(15, 24, 40, 0.4)', 'rgba(15, 24, 40, 0.75)', 'rgba(15, 24, 40, 0.92)']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Breath stage — ring and phase only */}
      <View style={styles.stage}>
        <BreathPetalRing
          size={RING_SIZE}
          animValue={exerciseAnimVal}
          petalColor="rgba(13, 148, 136, 0.38)"
        />
        <Text style={styles.phaseLabel}>{phaseDisplay}</Text>
      </View>

      {Platform.OS === 'web' ? (
        <View style={styles.dock}>{dockContent}</View>
      ) : (
        <BlurView intensity={48} tint="dark" style={styles.dock}>
          {dockContent}
        </BlurView>
      )}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BreatheSessionTheme.bg,
  },
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    ...Platform.select({
      web: { objectFit: 'cover' as const },
      default: {},
    }),
  },
  stage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 24,
    paddingTop: 8,
  },
  phaseLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 40,
    color: BreatheSessionTheme.text,
    letterSpacing: 0.4,
    marginTop: 36,
    textAlign: 'center',
  },
  dock: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    borderTopWidth: 1,
    borderColor: BreatheSessionTheme.dockBorder,
    backgroundColor: Platform.OS === 'web' ? 'rgba(15, 24, 40, 0.88)' : 'transparent',
    ...Platform.select({
      web: { backdropFilter: 'blur(20px)' },
      default: {},
    }),
  },
  dockInner: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 28,
    gap: 18,
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: BreatheSessionTheme.progressTrack,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: BreatheSessionTheme.progressFill,
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  timerCol: {
    flex: 1,
    gap: 2,
  },
  timerLarge: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 36,
    color: BreatheSessionTheme.text,
    fontVariant: ['tabular-nums'],
    letterSpacing: -1,
  },
  timerMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: BreatheSessionTheme.textMuted,
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
  },
  playGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playNudge: { marginLeft: 3 },
  completeBlock: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 8,
  },
  completeTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 26,
    color: BreatheSessionTheme.text,
  },
  primaryBtn: {
    backgroundColor: BreatheSessionTheme.accentTeal,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 999,
    width: '100%',
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#fff',
  },
  secondaryBtn: { paddingVertical: 4 },
  secondaryBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: BreatheSessionTheme.textMuted,
  },
})
