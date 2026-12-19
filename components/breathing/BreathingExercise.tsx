import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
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
import { soundSource } from '../../services/sounds/soundLoops'
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import { LinearGradient } from 'expo-linear-gradient'
import { SkiaBreathOrb } from '../skia/SkiaBreathOrb'
import { advanceStep, resumeStepIndex } from './breathProgress'
import { BreatheSessionDurationPicker } from './BreatheSessionDurationPicker'
import { ResetFlowNextButton } from '../reset/ResetFlowNextButton'
import { HomeFonts } from '../../constants/HomeTypography'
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
import { VoicePlayer, hasClip } from '../../services/voice/voicePlayer'
import {
  BREATHE_OUTRO_CLIP,
  breatheClipIds,
  breatheIntroFor,
  breatheVoiceReady,
  phaseVoicePlan,
} from '../../utils/breatheVoicePlan'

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
  if (isComplete || isPaused || !step) {
    return 0
  }
  if (step.id === 'inhale') {
    return 1
  }
  if (step.id === 'exhale') {
    return 3
  }
  if (step.id === 'hold') {
    const exhaleIdx = activeSteps.findIndex((s) => s.id === 'exhale')
    return exhaleIdx > stepIndex ? 2 : 4
  }
  return 0
}

const EASE_INHALE = Easing.bezier(0.25, 0.46, 0.45, 0.94)
const EASE_EXHALE = Easing.bezier(0.55, 0.06, 0.68, 0.19)

export type BreathingExerciseHandle = {
  /** Hard-stop timers, animation loop, and audio (call before navigating away). */
  stopSession: () => void
}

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
  /**
   * Spoken phase cues (Callirrhoe clips). When set, the clips replace the old hold cue, with an intro before
   * round 1 and an outro at the end. Undefined keeps the legacy audio behaviour.
   */
  voiceMix?: { voice: boolean; chime: boolean }
  /** Daily Flow / reset stack — skip to next modality mid-session. */
  onNextSession?: () => void
  nextSessionLabel?: string
  /**
   * Parent already showed Relax 3-2-1. Skip any inner countdown and start
   * the breath cycle as soon as this session screen mounts.
   */
  skipCountIn?: boolean
}

export const BreathingExercise = forwardRef(function BreathingExercise(
  {
    technique,
    initialDurationSec,
    onSessionComplete,
    onStartSuggested,
    continueLabel,
    onTimerComplete,
    backgroundMusicUrl,
    muteVoice = false,
    voiceMix,
    onNextSession,
    nextSessionLabel = 'Next session',
    skipCountIn = false,
  }: Props,
  ref: React.Ref<BreathingExerciseHandle>
) {
  const defaultSec = initialDurationSec ?? technique.defaultDurationSec
  const [durationSec, setDurationSec] = useState(defaultSec)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState(0)
  const [completedBreaths, setCompletedBreaths] = useState(0)
  // Spoken guidance: one player per exercise, intro before round 1, mid-phase timer cleared on every boundary.
  const vpRef = useRef<VoicePlayer | null>(null)
  const voiceMixRef = useRef(voiceMix)
  const midTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  /** Per-step clock so pause/resume continues the SAME phase instead of re-announcing it. */
  const stepClockRef = useRef({ idx: -1, elapsed: 0, segStart: 0, midFired: false })
  const voiceOn = !!voiceMix && breatheVoiceReady(technique.id, hasClip)
  const [introDone, setIntroDone] = useState(!voiceOn || !voiceMix?.voice)
  const introStartedRef = useRef(false)
  useEffect(() => {
    voiceMixRef.current = voiceMix
  }, [voiceMix])
  const [audioReady, setAudioReady] = useState(false)
  const [isSessionActive, setIsSessionActive] = useState(!!skipCountIn)
  const { settings, isLoading: settingsLoading } = useBreatheSettings()
  const exerciseAnimVal = useRef(new Animated.Value(0)).current
  const phaseAnim = useRef(new Animated.Value(0)).current
  const mountAnimationValue = useRef(new Animated.Value(0)).current
  const playBtnScale = useRef(new Animated.Value(1)).current
  const stopLoopRef = useRef<(() => void) | null>(null)
  const isPausedRef = useRef(false)
  const currentStepIndexRef = useRef(0)
  const effectiveModeRef = useRef<'disabled' | 'voice'>('voice')
  const phaseTickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const soundsRef = useRef<BreatheSessionSounds>({})
  const endingBellPlayedRef = useRef(false)
  const timerCompleteFiredRef = useRef(false)
  const elapsedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopSession = React.useCallback(() => {
    isPausedRef.current = true
    setIsPaused(true)
    setIsSessionActive(false)
    stopLoopRef.current?.()
    stopLoopRef.current = null
    if (phaseTickRef.current) {
      clearInterval(phaseTickRef.current)
      phaseTickRef.current = null
    }
    if (elapsedIntervalRef.current) {
      clearInterval(elapsedIntervalRef.current)
      elapsedIntervalRef.current = null
    }
    void stopPhaseAudio(soundsRef.current)
    void stopBackgroundMusic(soundsRef.current)
    void releaseBreatheSessionAudio(soundsRef.current)
    soundsRef.current = {}
    void deactivateKeepAwake()
  }, [])

  useImperativeHandle(ref, () => ({ stopSession }), [stopSession])

  const allSteps = useMemo(
    () => buildStepsMetadata(technique.steps, technique.stepLabels, technique.stepAudioIds),
    [technique.steps, technique.stepLabels, technique.stepAudioIds]
  )
  const activeSteps = useMemo(() => allSteps.filter((s) => !s.skipped), [allSteps])
  const currentStep = activeSteps[currentStepIndex] ?? activeSteps[0]
  const suggestedNext = useMemo(() => getSuggestedNextTechnique(technique.id), [technique.id])

  const durationLocked = !isPaused && elapsedTime > 0 && !isComplete
  const phaseDisplay = isComplete ? 'Complete' : currentStep?.label || ''

  useEffect(() => {
    Animated.timing(mountAnimationValue, {
      toValue: 1,
      duration: MOUNT_ANIMATION_DURATION,
      useNativeDriver: true,
    }).start()
  }, [mountAnimationValue])

  useEffect(() => {
    if (isPaused || isComplete || !isSessionActive || !introDone) {
      if (elapsedIntervalRef.current) {
        clearInterval(elapsedIntervalRef.current)
        elapsedIntervalRef.current = null
      }
      return
    }
    const interval = setInterval(() => {
      setElapsedTime((prev) => {
        if (prev + 1 >= durationSec) {
          setIsComplete(true)
          setIsPaused(true)
          return durationSec
        }
        return prev + 1
      })
    }, 1000)
    elapsedIntervalRef.current = interval
    return () => {
      clearInterval(interval)
      if (elapsedIntervalRef.current === interval) {
        elapsedIntervalRef.current = null
      }
    }
  }, [isPaused, isComplete, isSessionActive, durationSec, introDone])

  useEffect(() => {
    if (!currentStep || isPaused || isComplete || !isSessionActive) {
      if (phaseTickRef.current) {
        clearInterval(phaseTickRef.current)
      }
      phaseTickRef.current = null
      return
    }
    const sec = Math.max(1, Math.ceil(currentStep.duration / 1000))
    setPhaseSecondsLeft(sec)
    if (phaseTickRef.current) {
      clearInterval(phaseTickRef.current)
    }
    phaseTickRef.current = setInterval(() => {
      setPhaseSecondsLeft((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => {
      if (phaseTickRef.current) {
        clearInterval(phaseTickRef.current)
      }
      phaseTickRef.current = null
    }
  }, [currentStepIndex, currentStep, isPaused, isComplete, isSessionActive, technique.id])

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
  }, [currentStepIndex, currentStep, isPaused, isComplete, activeSteps, phaseAnim])

  useEffect(() => {
    void activateKeepAwakeAsync()
    return () => {
      void deactivateKeepAwake()
    }
  }, [])

  // Parent owns Relax 3-2-1. When skipCountIn is set, begin breathing immediately
  // so the session screen never waits for a second Play tap after countdown.
  useEffect(() => {
    if (skipCountIn) {
      setIsSessionActive(true)
      setIsPaused(false)
    }
  }, [skipCountIn])

  useEffect(() => {
    if (settingsLoading) {
      return
    }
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
        if (__DEV__) {
          console.warn('Breathing audio not loaded')
        }
        if (mounted) {
          setAudioReady(true)
        }
      }
    })()
    return () => {
      mounted = false
      void releaseBreatheSessionAudio(soundsRef.current)
      soundsRef.current = {}
      stopLoopRef.current?.()
      if (phaseTickRef.current) {
        clearInterval(phaseTickRef.current)
        phaseTickRef.current = null
      }
      if (elapsedIntervalRef.current) {
        clearInterval(elapsedIntervalRef.current)
        elapsedIntervalRef.current = null
      }
      void stopBackgroundMusic(soundsRef.current)
    }
  }, [settingsLoading])

  useEffect(() => {
    if (!voiceOn) {
      return
    }
    const vp = new VoicePlayer()
    vpRef.current = vp
    void vp.init(breatheClipIds(technique.id))
    return () => {
      if (midTimerRef.current) {
        clearTimeout(midTimerRef.current)
        midTimerRef.current = null
      }
      vpRef.current = null
      void vp.dispose()
    }
  }, [voiceOn, technique.id])

  // Intro: "Settle in. We'll begin with an inhale." plays once, before round 1. The breath loop and the elapsed
  // timer wait for it. Pausing during the intro skips it. Resume never replays it.
  useEffect(() => {
    if (introDone || !audioReady || !isSessionActive || isComplete) {
      return
    }
    const clip = breatheIntroFor(technique.id, hasClip)
    const vp = vpRef.current
    if (isPaused || !voiceMixRef.current?.voice || !vp || !clip || !hasClip(clip)) {
      setIntroDone(true)
      return
    }
    if (introStartedRef.current) {
      return
    }
    introStartedRef.current = true
    let alive = true
    void vp.play(clip).then(() => {
      if (alive) {
        setIntroDone(true)
      }
    })
    return () => {
      alive = false
      introStartedRef.current = false
      void vp.stopVoice()
    }
  }, [introDone, audioReady, isSessionActive, isPaused, isComplete, technique.id])

  useEffect(() => {
    if (isComplete && !endingBellPlayedRef.current) {
      endingBellPlayedRef.current = true
      void stopBackgroundMusic(soundsRef.current)
      void playEndingBell(soundsRef.current)
      if (vpRef.current && voiceMixRef.current?.voice && hasClip(BREATHE_OUTRO_CLIP)) {
        const vp = vpRef.current
        setTimeout(() => void vp.play(BREATHE_OUTRO_CLIP), 1600)
      }
    }
    if (!isComplete) {
      endingBellPlayedRef.current = false
    }
  }, [isComplete])

  useEffect(() => {
    if (!isComplete || timerCompleteFiredRef.current) {
      return
    }
    timerCompleteFiredRef.current = true
    onTimerComplete?.({ elapsedSec: elapsedTime, completedBreaths })
  }, [isComplete, elapsedTime, completedBreaths, onTimerComplete])

  useEffect(() => {
    isPausedRef.current = isPaused
  }, [isPaused])

  useEffect(() => {
    currentStepIndexRef.current = currentStepIndex
  }, [currentStepIndex])

  // Reset breath progress only when the technique or session (re)starts —
  // never on pause/resume, which re-runs the animation loop below.
  useEffect(() => {
    if (!isSessionActive) {
      return
    }
    exerciseAnimVal.setValue(0)
    setCurrentStepIndex(0)
    currentStepIndexRef.current = 0
    setCompletedBreaths(0)
  }, [technique.id, isSessionActive, exerciseAnimVal])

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
      void vpRef.current?.stopVoice()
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
      if (cancelled) {
        return
      }
      try {
        // Ensure audio session is ready for playback
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        })
        if (cancelled) {
          return
        }
        const { sound } = await Audio.Sound.createAsync(await soundSource(url), {
          isLooping: true,
          volume: 0.3,
          shouldPlay: true,
        })
        if (cancelled) {
          // Effect was cleaned up while we were loading — discard
          await sound.unloadAsync().catch(() => {})
          return
        }
        soundsRef.current.backgroundMusic = sound
      } catch (e) {
        if (__DEV__) {
          console.warn('[BreathingExercise] Background music load failed:', e)
        }
      }
    })()
    return () => {
      cancelled = true
      void stopBackgroundMusic(soundsRef.current)
    }
  }, [backgroundMusicUrl, isSessionActive, isComplete])

  useEffect(() => {
    if (!audioReady || !isSessionActive || isPaused || isComplete || !introDone) {
      stopLoopRef.current?.()
      stopLoopRef.current = null
      void stopPhaseAudio(soundsRef.current)
      return
    }

    stopLoopRef.current?.()
    // Resume from the step we paused on — do not reset indices here.

    // effectiveModeRef is kept in sync by a dedicated effect — read it per-step
    // so toggling sound mid-session takes effect on the very next breath phase
    const playStepSound = (step: StepMetadata, isFirstStep: boolean, resumedAtMs = 0) => {
      const resumed = resumedAtMs > 0
      if (settings.vibrationEnabled && !resumed) {
        Vibration.vibrate(100)
      }
      const vp = vpRef.current
      const vm = voiceMixRef.current
      if (vp && vm) {
        // New spoken guidance: fires on the phase boundary, in step with the sphere.
        const plan = phaseVoicePlan(
          technique.id,
          allSteps.indexOf(step),
          step.duration,
          technique.steps
        )
        if (midTimerRef.current) {
          clearTimeout(midTimerRef.current)
          midTimerRef.current = null
        }
        if (vm.chime && !resumed) {
          void vp.playChime()
        }
        if (vm.voice && plan.cue && hasClip(plan.cue)) {
          if (!resumed) vp.cue(plan.cue)
          const mid = plan.mid
          if (mid && hasClip(mid) && !stepClockRef.current.midFired) {
            midTimerRef.current = setTimeout(() => {
              midTimerRef.current = null
              if (!isStopped && !isPausedRef.current) {
                stepClockRef.current.midFired = true
                vp.cue(mid)
              }
            }, Math.max(0, plan.midAtMs - resumedAtMs))
          }
        }
        return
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

    const createStepAnimations = () => activeSteps.map((x) => makeStepAnimation(x))

    const makeStepAnimation = (x: (typeof activeSteps)[number], durationOverride?: number) => {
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
      return animateStep(toValue, durationOverride ?? x.duration, easing)
    }

    let animations = createStepAnimations()
    // Resume mid-breath: never restart at step 0 just because we paused.
    let stepIndex = resumeStepIndex(currentStepIndexRef.current, animations.length)
    let isStopped = false
    const clearMid = () => {
      if (midTimerRef.current) {
        clearTimeout(midTimerRef.current)
        midTimerRef.current = null
      }
    }

    const runStep = () => {
      if (isStopped || isPausedRef.current || !animations[stepIndex]) {
        return
      }

      const step = activeSteps[stepIndex]
      setCurrentStepIndex(stepIndex)
      currentStepIndexRef.current = stepIndex
      const clock = stepClockRef.current
      if (clock.idx !== stepIndex) {
        clock.idx = stepIndex
        clock.elapsed = 0
        clock.midFired = false
      }
      const resumedAt = clock.elapsed
      clock.segStart = Date.now()
      playStepSound(step, stepIndex === 0, resumedAt)
      const anim =
        resumedAt > 0
          ? makeStepAnimation(step, Math.max(1, step.duration - resumedAt))
          : animations[stepIndex]

      anim.start(({ finished }) => {
        void stopPhaseAudio(soundsRef.current)
        clearMid()
        if (finished) stepClockRef.current.idx = -1
        if (!finished || isStopped || isPausedRef.current) {
          return
        }
        const advanced = advanceStep({ stepIndex, completedBreaths: 0 }, animations.length)
        stepIndex = advanced.stepIndex
        if (advanced.completedBreaths > 0) {
          setCompletedBreaths((n) => n + advanced.completedBreaths)
          animations = createStepAnimations()
        }
        currentStepIndexRef.current = stepIndex
        runStep()
      })
    }

    runStep()

    stopLoopRef.current = () => {
      isStopped = true
      clearMid()
      const sc = stepClockRef.current
      if (sc.idx >= 0 && sc.segStart > 0) {
        sc.elapsed = Math.min(
          activeSteps[sc.idx]?.duration ?? 0,
          sc.elapsed + (Date.now() - sc.segStart)
        )
        sc.segStart = 0
      }
      animations.forEach((a) => a.stop())
      void stopPhaseAudio(soundsRef.current)
    }

    return () => {
      stopLoopRef.current?.()
      stopLoopRef.current = null
      void stopPhaseAudio(soundsRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    audioReady,
    isSessionActive,
    isPaused,
    isComplete,
    technique.id,
    activeSteps,
    exerciseAnimVal,
    settings.vibrationEnabled,
    introDone,
  ])

  const handlePlayPause = () => {
    if (isComplete) {
      stepClockRef.current = { idx: -1, elapsed: 0, segStart: 0, midFired: false }
      timerCompleteFiredRef.current = false
      endingBellPlayedRef.current = false
      setElapsedTime(0)
      setIsComplete(false)
      setCompletedBreaths(0)
      introStartedRef.current = false
      setIntroDone(!voiceOn || !voiceMixRef.current?.voice)
      setIsSessionActive(true)
      setIsPaused(false)
      return
    }
    if (!isSessionActive) {
      setIsSessionActive(true)
      setIsPaused(false)
      return
    }
    setIsPaused((p) => !p)
  }

  const showPlayIcon = !isSessionActive || isPaused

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

  const renderOrbCountdown = () => {
    if (!isSessionActive) {
      return null
    }
    return (
      <View style={styles.orbCountdownBlock} pointerEvents="none">
        <Text style={styles.phaseCountdown}>{phaseSecondsLeft}</Text>
      </View>
    )
  }

  const renderPhaseCaption = () => {
    if (!isSessionActive || isComplete) {
      return null
    }
    return (
      <Text style={styles.phaseCaption} pointerEvents="none">
        {phaseDisplay.toUpperCase()}
      </Text>
    )
  }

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
          {renderOrbCountdown()}
        </SkiaBreathOrb>
        {renderPhaseCaption()}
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
              <Icon name="refresh" size={26} color="#0B1411" />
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
          accessibilityLabel={!isSessionActive ? 'Start' : isPaused ? 'Resume' : 'Pause'}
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
                name={showPlayIcon ? 'play' : 'pause'}
                size={28}
                color="#0B1411"
                style={showPlayIcon ? styles.playNudge : undefined}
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
      ) : null}

      <View style={styles.stage}>{renderStage()}</View>

      <LinearGradient
        colors={['transparent', 'rgba(5, 10, 8, 0.3)', 'rgba(5, 10, 8, 0.78)']}
        locations={[0, 0.55, 1]}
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
})

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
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
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: 'rgba(196, 220, 208, 0.28)',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: BreatheSessionTheme.accentTeal,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 14,
      },
      android: { elevation: 8 },
      web: { boxShadow: '0 8px 28px rgba(0, 0, 0, 0.45)' },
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
  orbCountdownBlock: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseCaption: {
    marginTop: 28,
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    letterSpacing: 2.4,
    color: BreatheSessionTheme.accentTeal,
    textAlign: 'center',
  },
  phaseCountdown: {
    fontFamily: 'Inter_500Medium',
    fontSize: 64,
    color: '#0B1411',
    letterSpacing: -1,
    lineHeight: 78,
    ...Platform.select({
      web: {
        textShadow: 'none',
      },
      default: {
        textShadowColor: 'rgba(0,0,0,0.45)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 10,
      },
    }),
  },
  playNudge: { marginLeft: 3 },
  completeTitle: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 28,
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
