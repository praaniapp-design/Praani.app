import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDispatch, useSelector } from 'react-redux'
import { BreathingExercise } from '../components/breathing/BreathingExercise'
import type { BreathingExerciseHandle } from '../components/breathing/BreathingExercise'
import { SessionCompleteStudio } from '../components/premium/SessionCompleteStudio'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { BreatheSessionTheme } from '../constants/BreatheSessionTheme'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import {
  getBreathProgramById,
  getTechniqueById,
  MORNING_ROUTINE,
} from '../data/breathingTechniques'
import type { MainStackParamList } from '../types'
import type { RootState } from '../redux/store'
import type { AppDispatch } from '../redux/store'
import { canAccessBreathingTechnique } from '../services/billing/contentAccess'
import { openMembershipScreen } from '../services/billing/membershipNav'
import { useContentAccess } from '../hooks/useContentAccess'
import { Icon } from '../components/ui/Icon'
import { PlayerAtmosphereBackground } from '../components/session/PlayerAtmosphereBackground'
import { SessionCountIn } from '../components/session/SessionCountIn'
import { getBreatheSettings, saveBreatheSettings } from '../services/breathe/breatheSettings'
import { store } from '../redux/store'
import { useResetFlowNav } from '../hooks/useResetFlowNav'
import { advanceResetFlow, shouldAdvanceResetFlow } from '../utils/resetFlowNavigation'
import { leaveToMainOrBack } from '../utils/navigateToMain'
import { completeSession } from '../redux/yogaSlice'
import { useSessionLeaveGuard } from '../hooks/useSessionLeaveGuard'


type Scape = { id: string; title: string; url: string | null }

const CURATED_SCAPES: Scape[] = [
  {
    id: 'chimes-and-tones',
    title: 'Chimes',
    url: 'https://cdn.medito.app/mp3/backgroundsounds/chimes-and-tones-60024.mp3',
  },
  {
    id: 'peaceful-moment',
    title: 'Peace',
    url: 'https://cdn.medito.app/mp3/backgroundsounds/peaceful-moment-30024.mp3',
  },
  {
    id: 'rain',
    title: 'Rain',
    url: 'https://cdn.medito.app/mp3/backgroundsounds/rain-30024.mp3',
  },
  {
    id: 'safe-haven',
    title: 'Safe',
    url: 'https://cdn.medito.app/mp3/backgroundsounds/safe-haven-30024.mp3',
  },
  {
    id: 'waves',
    title: 'Waves',
    url: 'https://cdn.medito.app/mp3/backgroundsounds/waves-30024.mp3',
  },
  { id: 'off', title: 'Off', url: null },
]

const DEFAULT_SCAPE = CURATED_SCAPES[0]

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'BreathingSession'>
  route: RouteProp<MainStackParamList, 'BreathingSession'>
}

export default function BreathingSessionScreen({ navigation, route }: Props) {
  const params = route.params ?? ({} as NonNullable<typeof route.params>)
  const dispatch = useDispatch<AppDispatch>()
  const insets = useSafeAreaInsets()
  const { tryBreathingTechnique } = useContentAccess()
  const currentStreak = useSelector((s: RootState) => s.yoga?.currentStreak ?? 0)
  const allowed = useSelector((s: RootState) =>
    canAccessBreathingTechnique(s, params.techniqueId ?? '')
  )

  const [sessionKey, setSessionKey] = useState(0)
  const [studioOpen, setStudioOpen] = useState(false)
  const [completedMinutes, setCompletedMinutes] = useState(1)
  const [countInStep, setCountInStep] = useState<number | 'done'>(3)
  const sessionLoggedRef = useRef(false)
  const exerciseRef = useRef<BreathingExerciseHandle>(null)

  const stopBreathingSession = useCallback(() => {
    exerciseRef.current?.stopSession()
  }, [])
  useSessionLeaveGuard(stopBreathingSession)

  useEffect(() => {
    let live = true
    setCountInStep(3)
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
    ;(async () => {
      const settings = await getBreatheSettings()
      if (!live) {
        return
      }
      if (!settings.showSessionCountdown) {
        setCountInStep('done')
        return
      }
      await wait(1000)
      for (const step of [2, 1] as const) {
        if (!live) {
          return
        }
        setCountInStep(step)
        await wait(1000)
      }
      if (live) {
        setCountInStep('done')
      }
    })().catch(() => {
      if (live) {
        setCountInStep('done')
      }
    })
    return () => {
      live = false
    }
  }, [sessionKey, params.techniqueId])

  // ── Sound control ────────────────────────────────────────────────────────
  const [soundOn, setSoundOn] = useState(true)
  const [selectedScape, setSelectedScape] = useState<Scape>(DEFAULT_SCAPE)
  const [scapeMenuOpen, setScapeMenuOpen] = useState(false)

  // Animated toggle thumb position (0 = off/left, 1 = on/right)
  const toggleAnim = useRef(new Animated.Value(1)).current

  // Load persisted sound preference on mount
  useEffect(() => {
    getBreatheSettings()
      .then((s) => {
        const enabled =
          typeof s.backgroundMusicEnabled === 'boolean' ? s.backgroundMusicEnabled : true
        setSoundOn(enabled)
        toggleAnim.setValue(enabled ? 1 : 0)
        if (s.selectedSoundscapeId) {
          const match = CURATED_SCAPES.find((c) => c.id === s.selectedSoundscapeId)
          if (match) {
            setSelectedScape(match)
          }
        } else {
          setSelectedScape(DEFAULT_SCAPE)
        }
      })
      .catch(() => {})
  }, [toggleAnim])

  const toggleSound = useCallback(() => {
    const next = !soundOn
    setSoundOn(next)
    if (!next) {
      setScapeMenuOpen(false)
    }
    Animated.timing(toggleAnim, {
      toValue: next ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start()
    void saveBreatheSettings({ backgroundMusicEnabled: next })
  }, [soundOn, toggleAnim])

  const pickScape = (scape: Scape) => {
    setSelectedScape(scape)
    setScapeMenuOpen(false)
    void saveBreatheSettings({
      selectedSoundscapeId: scape.id,
      selectedSoundscapeUrl: scape.url ?? undefined,
      selectedSoundscapeTitle: scape.title,
    })
  }

  // backgroundMusicUrl: music URL when toggle ON + real scape selected
  // muteVoice: true when toggle ON + "Off" scape = complete silence (no music, no hold cue)
  const backgroundMusicUrl = soundOn && selectedScape.url ? selectedScape.url : null
  const muteVoice = soundOn && selectedScape.id === 'off'

  useEffect(() => {
    if (params.resetFlowId) {
      return
    }
    if (!params.techniqueId || !getTechniqueById(params.techniqueId)) {
      return
    }
    if (allowed) {
      return
    }
    openMembershipScreen()
    leaveToMainOrBack(navigation)
  }, [allowed, navigation, params.resetFlowId, params.techniqueId])

  const technique = params.techniqueId ? getTechniqueById(params.techniqueId) : undefined
  const durationSec = params.durationSec ?? technique?.defaultDurationSec ?? 120

  const programStepIndex = params.programStepIndex
  const programId = params.programId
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
        leaveToMainOrBack(navigation)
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
          leaveToMainOrBack(navigation)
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
      params.resetFlowId != null && params.resetStepIndex != null
        ? {
            resetFlowId: params.resetFlowId,
            resetStepIndex: params.resetStepIndex,
          }
        : undefined
    if (shouldAdvanceResetFlow(resetParams, store.getState())) {
      advanceResetFlow(dispatch, navigation, store.getState(), params.resetStepIndex!)
      return
    }

    leaveToMainOrBack(navigation)
  }, [
    navigation,
    programId,
    programStepIndex,
    breathProgram,
    tryBreathingTechnique,
    dispatch,
    params.resetFlowId,
    params.resetStepIndex,
  ])

  const hasNextProgramStep = useMemo(() => {
    if (programId === 'morning' && programStepIndex === 0) {
      return true
    }
    if (breathProgram && programStepIndex != null) {
      return programStepIndex < breathProgram.steps.length - 1
    }
    return false
  }, [programId, programStepIndex, breathProgram])

  const resetFlowParams =
    params.resetFlowId != null && params.resetStepIndex != null
      ? {
          resetFlowId: params.resetFlowId,
          resetStepIndex: params.resetStepIndex,
        }
      : undefined
  const { ctx: resetCtx, onNext: resetNext, onExit: resetExit } = useResetFlowNav(resetFlowParams)

  const resetFlowActive = resetCtx != null
  const resetHasMoreSteps = resetCtx?.canGoNext ?? false

  const resetEyebrow = resetCtx
    ? `Daily routine · Step ${resetCtx.stepIndex + 1} of ${resetCtx.totalSteps}`
    : null
  const leaveSession = useCallback(() => {
    stopBreathingSession()
    leaveToMainOrBack(navigation)
  }, [navigation, stopBreathingSession])

  const onClosePress = useCallback(() => {
    stopBreathingSession()
    if (resetCtx) {
      resetExit()
      return
    }
    leaveToMainOrBack(navigation)
  }, [navigation, resetCtx, resetExit, stopBreathingSession])

  const handleResetNext = useCallback(() => {
    stopBreathingSession()
    resetNext()
  }, [resetNext, stopBreathingSession])

  const handleTimerComplete = useCallback(
    (stats: { elapsedSec: number; completedBreaths: number }) => {
      if (sessionLoggedRef.current) {
        return
      }
      sessionLoggedRef.current = true

      const durationMinutes = Math.max(1, Math.round(stats.elapsedSec / 60))
      setCompletedMinutes(durationMinutes)

      const isLastProgramStep = !hasNextProgramStep && (programId != null || breathProgram != null)

      dispatch(
        completeSession({
          courseId: params.techniqueId,
          completedAt: new Date().toISOString(),
          durationMinutes,
          uniquePoseSlugs: 0,
          modality: 'breathe',
          programCompleted: isLastProgramStep ? true : undefined,
        })
      )

      setStudioOpen(true)
    },
    [dispatch, params.techniqueId, hasNextProgramStep, programId, breathProgram]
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
    leaveSession()
  }, [hasNextProgramStep, resetFlowActive, advanceProgram, leaveSession])

  const handleStartSuggested = useCallback(
    (techniqueId: string) => {
      const next = getTechniqueById(techniqueId)
      if (!next || !tryBreathingTechnique(techniqueId)) {
        return
      }
      navigation.replace('BreathingSession', {
        techniqueId,
        durationSec: next.defaultDurationSec,
      })
    },
    [navigation, tryBreathingTechnique]
  )

  if (!technique) {
    return (
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity onPress={() => leaveToMainOrBack(navigation)} style={styles.closeBtn}>
          <Icon name="close" size={22} color={BreatheSessionTheme.text} />
        </TouchableOpacity>
        <Text style={styles.error}>Technique not found</Text>
      </SafeAreaView>
    )
  }

  if (!allowed) {
    return (
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity onPress={() => leaveToMainOrBack(navigation)} style={styles.closeBtn}>
          <Icon name="close" size={22} color={BreatheSessionTheme.text} />
        </TouchableOpacity>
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

  if (countInStep !== 'done') {
    // Exclusive countdown screen — session chrome is not mounted underneath.
    return (
      <View style={styles.countInPage}>
        <SessionCountIn count={typeof countInStep === 'number' ? countInStep : 3} eyebrow="Relax" />
      </View>
    )
  }

  return (
    <View style={styles.sessionRoot}>
      <PlayerAtmosphereBackground />
      {/* Darkened foliage vignette over bright player atmosphere */}
      <LinearGradient
        colors={[...BreatheSessionTheme.atmosphereWash]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={[styles.topBar, { paddingTop: insets.top > 0 ? 4 : 12 }]}>
          <View style={styles.topBarHeader}>
            <View style={styles.topBarText}>
              {resetEyebrow ? <Text style={styles.eyebrow}>{resetEyebrow}</Text> : null}
              {!resetEyebrow && programEyebrow ? (
                <Text style={styles.eyebrow}>{programEyebrow}</Text>
              ) : null}
              <Text style={styles.title}>{technique.name}</Text>
              <Text style={styles.pattern}>{technique.timingLabel}</Text>
            </View>
            <TouchableOpacity
              onPress={onClosePress}
              style={styles.closeBtn}
              accessibilityLabel="Close session"
              hitSlop={12}
            >
              <Icon name="close" size={22} color={BreatheSessionTheme.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.topBarActions}>
            {soundOn ? (
              <TouchableOpacity
                style={styles.soundSelectBtn}
                onPress={() => setScapeMenuOpen((p) => !p)}
                activeOpacity={0.85}
                accessibilityLabel="Choose soundscape"
              >
                <Text style={styles.soundSelectText} numberOfLines={1}>
                  {selectedScape.title}
                </Text>
                <Icon
                  name={scapeMenuOpen ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={BreatheSessionTheme.textMuted}
                />
              </TouchableOpacity>
            ) : null}

            {/* Animated sound toggle — label outside, ON/OFF inside track */}
            <TouchableOpacity
              onPress={toggleSound}
              style={styles.toggleWrapper}
              accessibilityLabel={soundOn ? 'Sound on — tap to mute' : 'Sound off — tap to enable'}
              hitSlop={10}
              activeOpacity={0.85}
            >
              <Text style={styles.toggleLabel}>Sound</Text>
              <Animated.View
                style={[
                  styles.toggleTrack,
                  {
                    backgroundColor: toggleAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['rgba(255,255,255,0.1)', 'rgba(122, 168, 148, 0.32)'],
                    }),
                    borderColor: toggleAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['rgba(196, 220, 208, 0.22)', 'rgba(168, 197, 184, 0.45)'],
                    }),
                  },
                ]}
              >
                <Text style={[styles.toggleStateText, soundOn && styles.toggleStateTextOn]}>
                  {soundOn ? 'ON' : 'OFF'}
                </Text>
                <Animated.View
                  style={[
                    styles.toggleThumb,
                    {
                      transform: [
                        {
                          translateX: toggleAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [2, 26],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              </Animated.View>
            </TouchableOpacity>
          </View>
        </View>

        {soundOn && scapeMenuOpen ? (
          <View style={styles.scapeMenu}>
            {CURATED_SCAPES.map((s) => {
              const active = s.id === selectedScape.id
              return (
                <TouchableOpacity
                  key={s.id}
                  style={[styles.scapeMenuItem, active && styles.scapeMenuItemOn]}
                  onPress={() => pickScape(s)}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.scapeMenuItemText, active && styles.scapeMenuItemTextOn]}>
                    {s.title}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        ) : null}

        <View style={styles.exerciseFlex}>
          <BreathingExercise
            ref={exerciseRef}
            key={sessionKey}
            technique={technique}
            initialDurationSec={durationSec}
            backgroundMusicUrl={backgroundMusicUrl}
            muteVoice={muteVoice}
            onTimerComplete={handleTimerComplete}
            onStartSuggested={handleStartSuggested}
            skipCountIn
            continueLabel={
              hasNextProgramStep || resetHasMoreSteps ? 'Continue to next step' : 'Done'
            }
            onNextSession={resetCtx ? handleResetNext : undefined}
            nextSessionLabel={
              resetCtx?.canGoNext ? 'Next session' : resetCtx ? 'Finish flow' : undefined
            }
          />
        </View>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  sessionRoot: {
    flex: 1,
    backgroundColor: BreatheSessionTheme.bg,
    overflow: 'hidden',
  },
  countInPage: {
    flex: 1,
    backgroundColor: BreatheSessionTheme.bg,
  },
  safe: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  exerciseFlex: {
    flex: 1,
    position: 'relative',
    backgroundColor: 'transparent',
  },
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    zIndex: 10,
    gap: 10,
  },
  topBarHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  topBarText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
    paddingRight: 4,
  },
  eyebrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: BreatheSessionTheme.accentTeal,
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  title: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 22,
    lineHeight: 28,
    color: BreatheSessionTheme.text,
    letterSpacing: -0.5,
  },
  pattern: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: BreatheSessionTheme.textMuted,
    marginTop: 2,
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  toggleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toggleLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: BreatheSessionTheme.textMuted,
    letterSpacing: 0.2,
  },
  toggleTrack: {
    width: 62,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    paddingHorizontal: 2,
  },
  toggleStateText: {
    position: 'absolute',
    right: 7,
    fontFamily: HomeFonts.bold,
    fontSize: 9,
    color: BreatheSessionTheme.textSoft,
    letterSpacing: 0.5,
  },
  toggleStateTextOn: {
    left: 7,
    right: undefined,
    color: BreatheSessionTheme.accentTeal,
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2,
    elevation: 3,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(196, 220, 208, 0.22)',
  },
  soundSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(196, 220, 208, 0.22)',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  soundSelectText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: BreatheSessionTheme.text,
  },
  scapeMenu: {
    marginHorizontal: 20,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: 'rgba(196, 220, 208, 0.22)',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    paddingVertical: 6,
    ...PraaniTheme.shadowCard,
  },
  scapeMenuItem: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    marginHorizontal: 6,
  },
  scapeMenuItemOn: {
    backgroundColor: 'rgba(122, 168, 148, 0.22)',
  },
  scapeMenuItemText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: BreatheSessionTheme.textMuted,
  },
  scapeMenuItemTextOn: {
    color: BreatheSessionTheme.accentTeal,
    fontFamily: HomeFonts.semiBold,
  },
  error: {
    padding: 24,
    color: BreatheSessionTheme.text,
    fontFamily: HomeFonts.medium,
  },
})
