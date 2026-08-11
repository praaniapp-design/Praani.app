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
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import { LinearGradient } from 'expo-linear-gradient'
import { SkiaBreathOrb } from '../skia/SkiaBreathOrb'
import { BreatheInterlude } from './BreatheInterlude'
import { BreatheSessionDurationPicker } from './BreatheSessionDurationPicker'
import { ResetFlowNextButton } from '../reset/ResetFlowNextButton'
import { HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { BreatheSessionTheme } from '../../constants/BreatheSessionTheme'
import { getSuggestedNextTechnique } from '../../data/breathingTechniques'
import type { BreathingTechnique } from '../../data/breathingTechniques'
import { buildStepsMetadata } from '../../data/breathingStepMetadata'
import type { StepMetadata } from '../../data/breathingStepMetadata'
import type { BreatheSessionSounds } from '../../data/breatheAudioAssets'
import {
  pauseBackgroundMusic,
  playEndingBell,
  playResolvedPhaseCue,
  releaseBreatheSessionAudio,
  resumeBackgroundMusic,
  setupBreatheSessionAudio,
  stopBackgroundMusic,
  stopPhaseAudio,
} from '../../data/breatheAudioAssets'
import { resolveAudioForPhase } from '../../utils/breatheAudioResolver'
import { useBreatheSettings } from '../../hooks/useBreatheSettings'
import { Icon } from '../ui/Icon'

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
  /** When set, timer completion is delegated to the parent (e.g. SessionCompleteStudio). */
  onTimerComplete?: (stats: { elapsedSec: number; completedBreaths: number }) => void
  /**
   * URL of the ambient track to loop during the session.
   * null / undefined = no background music (voice mode only).
   * Managed by the parent screen — changing this swaps the track live.
   */
  backgroundMusicUrl?: string | null
  muteVoice?: boolean
  /** Daily Flow / reset stack — skip to next modality mid-session. */
  onNextSession?: () => void
  nextSessionLabel?: string
}

export const BreathingExercise: React.FC<Props> = ({
  technique,
  initialDurationSec,
  onSessionComplete,
  onStartSuggested,
  continueLabel,
  onTimerComplete,
  backgroundMusicUrl,
  muteVoice = false,
  onNextSession,
  nextSessionLabel = 'Next session',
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
  const [isSessionActive, setIsSessionActive] = useState(false)
  const { settings, isLoading: settingsLoading } = useBreatheSettings()
  const exerciseAnimVal = useRef(new Animated.Value(0)).current
  const phaseAnim = useRef(new Animated.Value(0)).current
  const mountAnimationValue = useRef(new Animated.Value(0)).current
  const playBtnScale = useRef(new Animated.Value(1)).current
  const stopLoopRef = useRef<(() => void) | null>(null)
  const isPausedRef = useRef(false)
  const effectiveModeRef = useRef<'disabled' | 'voice'>('voice')
  const phaseTickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const soundsRef = useRef<BreatheSessionSounds>({})
  const endingBellPlayedRef = useRef(false)
  const timerCompleteFiredRef = useRef(false)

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
    if (isPaused || isComplete || !isSessionActive || elapsedTime >= durationSec) return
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
  }, [isPaused, isComplete, isSessionActive, elapsedTime, durationSec])

  useEffect(() => {
    if (!currentStep || isPaused || isComplete || !isSessionActive) {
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
  }, [currentStepIndex, currentStep?.duration, isPaused, isComplete, isSessionActive, technique.id])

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
    void activateKeepAwakeAsync()
    return () => {
      void deactivateKeepAwake()
    }
  }, [])

  useEffect(() => {
    if (settingsLoading) return
    if (!settings.showSessionCountdown) {
      setIsSessionActive(true)
    }
  }, [settingsLoading, settings.showSessionCountdown])

  useEffect(() => {
    if (settingsLoading) return
    let mounted = true
    ;(async () => {
      try {
        await releaseBreatheSessionAudio(soundsRef.current)
        // Always load voice assets — effective mode derived from backgroundMusicUrl prop
        const sounds = await setupBreatheSessionAudio('voice')
        if (!mounted) {
          await releaseBreatheSessionAudio(sounds)
          return
        }
        soundsRef.current = sounds
        setAudioReady(true)
      } catch {
        if (__DEV__) console.warn('Breathing audio not loaded')
        if (mounted) setAudioReady(true)
      }
    })()
    return () => {
      mounted = false
      void releaseBreatheSessionAudio(soundsRef.current)
      soundsRef.current = {}
    }
  }, [settingsLoading])

  useEffect(() => {
    if (isComplete && !endingBellPlayedRef.current) {
      endingBellPlayedRef.current = true
      void stopBackgroundMusic(soundsRef.current)
      void playEndingBell(soundsRef.current)
    }
    if (!isComplete) {
      endingBellPlayedRef.current = false
    }
  }, [isComplete])

  useEffect(() => {
    if (!isComplete || timerCompleteFiredRef.current) return
    timerCompleteFiredRef.current = true
    onTimerComplete?.({ elapsedSec: elapsedTime, completedBreaths })
  }, [isComplete, elapsedTime, completedBreaths, onTimerComplete])

  useEffect(() => {
    isPausedRef.current = isPaused
  }, [isPaused])

  // Keep effectiveModeRef current so the running loop reads the latest value
  useEffect(() => {
    effectiveModeRef.current = backgroundMusicUrl || muteVoice ? 'disabled' : 'voice'
  }, [backgroundMusicUrl, muteVoice])

  useEffect(() => {
    if (isComplete) {
      void stopPhaseAudio(soundsRef.current)
      return
    }
    if (isPaused) {
      void stopPhaseAudio(soundsRef.current)
      void pauseBackgroundMusic(soundsRef.current)
    } else {
      void resumeBackgroundMusic(soundsRef.current)
    }
  }, [isPaused, isComplete])

  // ── Background music — driven by prop from parent screen ───────────────────
  useEffect(() => {
    if (!isSessionActive || isComplete || !backgroundMusicUrl) {
      void stopBackgroundMusic(soundsRef.current)
      return
    }
    let cancelled = false
    const url = backgroundMusicUrl
    void (async () => {
      // Stop any previous music first
      await stopBackgroundMusic(soundsRef.current)
      if (cancelled) return
      try {
        // Ensure audio session is ready for playback
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        })
        if (cancelled) return
        const { sound } = await Audio.Sound.createAsync(
          { uri: url },
          { isLooping: true, volume: 0.3, shouldPlay: true }
        )
        if (cancelled) {
          // Effect was cleaned up while we were loading — discard
          await sound.unloadAsync().catch(() => {})
          return
        }
        soundsRef.current.backgroundMusic = sound
      } catch (e) {
        if (__DEV__) console.warn('[BreathingExercise] Background music load failed:', e)
      }
    })()
    return () => {
      cancelled = true
      void stopBackgroundMusic(soundsRef.current)
    }
  }, [backgroundMusicUrl, isSessionActive, isComplete])

  useEffect(() => {
    if (!audioReady || !isSessionActive || isPaused || isComplete) {
      stopLoopRef.current?.()
      stopLoopRef.current = null
      void stopPhaseAudio(soundsRef.current)
      return
    }

    stopLoopRef.current?.()
    exerciseAnimVal.setValue(0)
    setCurrentStepIndex(0)
    setCompletedBreaths(0)

    // effectiveModeRef is kept in sync by a dedicated effect — read it per-step
    // so toggling sound mid-session takes effect on the very next breath phase
    const playStepSound = (step: StepMetadata, isFirstStep: boolean) => {
      if (settings.vibrationEnabled) {
        Vibration.vibrate(100)
      }
      const resolved = resolveAudioForPhase(
        step.duration,
        step.audioId,
        effectiveModeRef.current as 'disabled' | 'voice' | 'music',
        isFirstStep
      )
      void playResolvedPhaseCue(soundsRef.current, resolved)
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
      playStepSound(step, stepIndex === 0)

      animations[stepIndex].start(({ finished }) => {
        void stopPhaseAudio(soundsRef.current)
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
      void stopPhaseAudio(soundsRef.current)
    }

    return () => {
      stopLoopRef.current?.()
      stopLoopRef.current = null
      void stopPhaseAudio(soundsRef.current)
    }
  }, [
    audioReady,
    isSessionActive,
    isPaused,
    isComplete,
    technique.id,
    activeSteps,
    exerciseAnimVal,
    settings.vibrationEnabled,
  ])

  const handlePlayPause = () => {
    if (isComplete) {
      timerCompleteFiredRef.current = false
      endingBellPlayedRef.current = false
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
          <SkiaBreathOrb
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
        <SkiaBreathOrb size={ORB_SIZE} animValue={exerciseAnimVal} phaseAnim={phaseAnim}>
          {renderPhaseText()}
        </SkiaBreathOrb>
      </View>
    )
  }

  const renderFloatingControls = () => {
    if (isComplete && onTimerComplete) {
      return (
        <View style={styles.hudContent}>
          <Text style={styles.completeTitle}>Session complete</Text>
          <Text style={styles.completeStats}>Wrapping up…</Text>
        </View>
      )
    }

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
              <Icon name="refresh" size={26} color="#fff" />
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
              <Icon name="arrow-forward" size={14} color={BreatheSessionTheme.textSoft} />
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
              <Icon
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

  const handleInterludeComplete = () => {
    setIsSessionActive(true)
  }

  const showInterlude =
    !settingsLoading && settings.showSessionCountdown && !isSessionActive && !isComplete

  return (
    <Animated.View style={[styles.container, { opacity: mountAnimationValue }]}>
      {showInterlude ? <BreatheInterlude onComplete={handleInterludeComplete} /> : null}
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

      <View style={styles.controlsOverlay} pointerEvents="box-none">
        {renderFloatingControls()}
      </View>

      {onNextSession && !isComplete ? (
        <ResetFlowNextButton
          floating
          onPress={onNextSession}
          label={nextSessionLabel}
          style={styles.nextSessionCorner}
        />
      ) : null}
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
    // Keep orb clear of play + duration dock
    paddingBottom: 168,
  },
  controlsFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 140,
    zIndex: 3,
  },
  controlsOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 4,
    paddingBottom: Platform.OS === 'ios' ? 36 : 28,
    paddingHorizontal: 28,
  },
  hudContent: {
    alignItems: 'center',
    gap: 14,
  },
  nextSessionCorner: {
    // Sit above the duration chips; SafeArea handled by floating inset
    bottom: Platform.OS === 'ios' ? 88 : 80,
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
    fontFamily: NumericFonts.extraBold,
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
