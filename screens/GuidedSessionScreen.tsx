import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  useWindowDimensions,
  Image,
  type LayoutChangeEvent,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import {
  getYogaCourseById,
  getYogaCourseCover,
  MORNING_ROUTINE,
  POSE_MAP,
  YogaPose,
} from '../data/yoga-data'
import { resolveCourseSchedule } from '../data/yoga-courses'
import YogaTheme from '../constants/YogaTheme'
import YogaSessionTheme from '../constants/YogaSessionTheme'
import { HomeStudioTheme } from '../constants/HomeStudioTheme'
import { HomeFonts, NumericFonts } from '../constants/HomeTypography'
import { SessionCompleteStudio } from '../components/premium/SessionCompleteStudio'
import { useSessionTimer } from '../hooks/useSessionTimer'
import { useSessionLeaveGuard } from '../hooks/useSessionLeaveGuard'
import { leaveToMainOrBack } from '../utils/navigateToMain'
import {
  SessionAtmosphereBackground,
  YogaExerciseScene,
} from '../components/yoga/YogaExerciseScene'
import { estimateSessionDockHeight } from '../components/yoga/yogaExerciseSceneLayout'
import { UpNextBanner } from '../components/yoga/UpNextBanner'
import { SessionProgressBar } from '../components/yoga/SessionProgressBar'
import { SessionControlStrip } from '../components/yoga/SessionControlStrip'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { InfoIconButton } from '../components/yoga/InfoIconButton'
import { SessionHeaderButton } from '../components/yoga/SessionHeaderButton'
import { PoseIllustration } from '../components/yoga/PoseIllustration'
import { BreatheInterlude } from '../components/breathing/BreatheInterlude'
import { PoseInfoSheet } from '../components/yoga/PoseInfoSheet'
import { useDispatch, useSelector } from 'react-redux'
import { store } from '../redux/store'
import type { AppDispatch } from '../redux/store'
import { ResetFlowNextButton } from '../components/reset/ResetFlowNextButton'
import { useResetFlowNav } from '../hooks/useResetFlowNav'
import { advanceResetFlow, shouldAdvanceResetFlow } from '../utils/resetFlowNavigation'
import { getProgramById, nextUnlockedProgramDay } from '../data/yoga-data'
import { completeProgramDay, completeSession } from '../redux/yogaSlice'
import type { RootState } from '../redux/store'
import type { MainStackParamList } from '../types'
import { canAccessCustomYogaSession, canAccessYogaCourse } from '../services/billing/contentAccess'
import { openMembershipScreen } from '../services/billing/membershipNav'

type ModTier = 'easier' | 'standard' | 'harder'

function shouldShowModalSteps(pose: YogaPose): boolean {
  if (pose.instructions.length < 2) {
    return false
  }
  const desc = pose.pose_description.trim().toLowerCase()
  if (pose.instructions.length === 1 && pose.instructions[0].trim().toLowerCase() === desc) {
    return false
  }
  return true
}

type Props = {
  route: RouteProp<MainStackParamList, 'GuidedSession'>
  navigation: StackNavigationProp<MainStackParamList, 'GuidedSession'>
}

export const GuidedSessionScreen: React.FC<Props> = ({ route, navigation }) => {
  // Deep link `/yoga/session` may arrive with undefined params — never dereference raw.
  const params = useMemo(() => route.params ?? ({} as NonNullable<typeof route.params>), [route])
  const isCustom = !!params.customSession
  const allowCustom = useSelector((s: RootState) => canAccessCustomYogaSession(s))
  const allowCourse = useSelector((s: RootState) =>
    !isCustom && params.courseId ? canAccessYogaCourse(s, params.courseId) : true
  )

  useEffect(() => {
    if (isCustom) {
      if (allowCustom) {
        return
      }
      openMembershipScreen()
      navigation.goBack()
      return
    }
    if (allowCourse) {
      return
    }
    openMembershipScreen()
    navigation.goBack()
  }, [isCustom, allowCustom, allowCourse, navigation])

  const programId = !isCustom && 'courseId' in params ? params.programId : undefined
  const programStepIndex = !isCustom && 'courseId' in params ? params.programStepIndex : undefined
  const course = !isCustom && params.courseId ? getYogaCourseById(params.courseId) : undefined
  const hasSession = isCustom || !!course
  const insets = useSafeAreaInsets()
  const { height: windowHeight, width: windowWidth } = useWindowDimensions()
  const ringSize = windowHeight < 700 ? 108 : 126
  const topChrome = (insets.top > 0 ? 0 : 8) + 8 + YogaTheme.session.progressGap + 44
  const dockHeight = estimateSessionDockHeight(windowHeight, ringSize)
  const stageWidth = Math.max(180, windowWidth - 32)
  const stageHeight = Math.max(
    180,
    windowHeight - insets.top - insets.bottom - topChrome - dockHeight
  )
  const [stageBox, setStageBox] = useState({ width: stageWidth, height: stageHeight })
  const onStageLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    if (width < 1 || height < 1) {
      return
    }
    setStageBox((prev) =>
      Math.abs(prev.width - width) < 0.5 && Math.abs(prev.height - height) < 0.5
        ? prev
        : { width, height }
    )
  }, [])
  const sceneWidth = stageBox.width > 0 ? stageBox.width : stageWidth
  const sceneHeight = stageBox.height > 0 ? stageBox.height : stageHeight

  const resetFlowParams = useMemo(
    () =>
      !isCustom && 'resetFlowId' in params && params.resetFlowId != null
        ? { resetFlowId: params.resetFlowId, resetStepIndex: params.resetStepIndex ?? 0 }
        : undefined,
    [isCustom, params]
  )

  const {
    ctx: resetCtx,
    onBack: resetBack,
    onNext: resetNext,
    onExit: resetExit,
  } = useResetFlowNav(resetFlowParams)

  const sequence = useMemo(() => {
    if (isCustom && params.customSession) {
      return params.customSession.sequence
    }
    if (course) {
      return resolveCourseSchedule(course)
    }
    return []
  }, [isCustom, course, params])

  const restBetweenPoses = isCustom
    ? params.customSession?.restBetweenPoses ?? 0
    : course?.rest_between_poses ?? 0
  // One studio accent for every session — course accents are for browse cards only.
  const color = YogaSessionTheme.accent
  const sessionTitle = isCustom
    ? params.customSession?.title ?? 'Session'
    : course?.name ?? 'Session'
  const sessionBenefitHeadline = isCustom
    ? 'Move with intention — modify any pose as needed.'
    : course?.benefit_headline ?? 'Guided practice at your own pace.'
  const durationMinutes = isCustom
    ? params.customSession?.durationMinutes ?? 0
    : course?.duration_minutes ?? 0
  const courseId = isCustom ? 'generated-session' : course?.id ?? ''

  const dispatch = useDispatch<AppDispatch>()
  const activeProgram = useSelector((s: RootState) => s.yoga?.activeProgram ?? null)
  const currentStreak = useSelector((s: RootState) => s.yoga?.currentStreak ?? 0)
  const [modTier, setModTier] = useState<ModTier>('standard')
  const [infoOpen, setInfoOpen] = useState(false)
  const [sessionStarted, setSessionStarted] = useState(false)
  const [interludeOpen, setInterludeOpen] = useState(false)

  const {
    state,
    currentPoseIndex,
    timeRemaining,
    isResting,
    restTimeRemaining,
    progress,
    totalProgress,
    currentPose,
    nextPose,
    isSideSwitch,
    sideSwitchRemaining,
    play,
    pause,
    next,
    previous,
    restart,
    dispose,
  } = useSessionTimer(sequence, restBetweenPoses)

  const stopYogaSession = useCallback(() => {
    pause()
    dispose()
  }, [pause, dispose])
  useSessionLeaveGuard(stopYogaSession)

  const fadeAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start()
  }, [currentPoseIndex, fadeAnim])

  const uniquePoseSlugs = useMemo(() => new Set(sequence.map((s) => s.pose_slug)).size, [sequence])

  const completedDispatch = useRef(false)
  useEffect(() => {
    if (state !== 'complete' || completedDispatch.current) {
      return
    }
    completedDispatch.current = true

    let programCompleted = false
    if (activeProgram) {
      const prog = getProgramById(activeProgram.id)
      if (prog) {
        const nextDay = nextUnlockedProgramDay(prog, activeProgram.completedDays)
        const dayDef = prog.days.find((d) => d.dayIndex === nextDay)
        if (dayDef?.courseId === courseId) {
          dispatch(completeProgramDay(nextDay))
          programCompleted = nextDay === prog.totalDays
        }
      }
    }

    dispatch(
      completeSession({
        courseId,
        completedAt: new Date().toISOString(),
        durationMinutes,
        uniquePoseSlugs,
        programCompleted,
      })
    )
  }, [state, courseId, dispatch, durationMinutes, uniquePoseSlugs, activeProgram])

  const showModTiers = !!currentPose?.modifications

  const resetHasMoreSteps = resetCtx?.canGoNext ?? false

  const handleExitSession = useCallback(() => {
    stopYogaSession()
    if (resetCtx) {
      resetExit()
      return
    }
    leaveToMainOrBack(navigation)
  }, [navigation, resetCtx, resetExit, stopYogaSession])

  const handleExitComplete = useCallback(() => {
    stopYogaSession()
    if (programId === 'morning' && programStepIndex === 0) {
      const next = MORNING_ROUTINE.steps[1]
      navigation.replace('GuidedSession', {
        courseId: next.courseId,
        programId: 'morning',
        programStepIndex: 1,
        resetFlowId: resetFlowParams?.resetFlowId,
        resetStepIndex: resetFlowParams?.resetStepIndex,
      })
      return
    }
    if (
      shouldAdvanceResetFlow(resetFlowParams, store.getState()) &&
      resetFlowParams?.resetStepIndex != null
    ) {
      advanceResetFlow(dispatch, navigation, store.getState(), resetFlowParams.resetStepIndex)
      return
    }
    leaveToMainOrBack(navigation)
  }, [navigation, programId, programStepIndex, resetFlowParams, dispatch, stopYogaSession])

  const handleResetNext = useCallback(() => {
    stopYogaSession()
    resetNext()
  }, [resetNext, stopYogaSession])

  const handleRestart = useCallback(() => {
    completedDispatch.current = false
    setSessionStarted(false)
    restart()
  }, [restart])

  if (!hasSession) {
    return (
      <SafeAreaView style={styles.completeSafe} edges={['top', 'bottom']}>
        <Text style={styles.completeTitle}>Session not found</Text>
        <Text style={styles.completeSub}>
          This session may have been removed or the link is invalid.
        </Text>
        <HeaderBackButton onPress={handleExitSession} color={YogaTheme.textPrimary} />
      </SafeAreaView>
    )
  }

  const firstPose = sequence[0] ? POSE_MAP[sequence[0].pose_slug] : null

  if (!sessionStarted && state !== 'complete') {
    return (
      <SafeAreaView style={styles.readySafe} edges={['top', 'bottom']}>
        <View style={styles.readyContent}>
          <HeaderBackButton
            onPress={() => (resetCtx ? resetBack() : handleExitSession())}
            color={YogaTheme.textPrimary}
            style={{ alignSelf: 'flex-start' }}
          />
          {!isCustom && course ? (
            <Image
              source={getYogaCourseCover(course.id)}
              style={styles.readyPhoto}
              resizeMode="cover"
            />
          ) : firstPose ? (
            <PoseIllustration poseSlug={firstPose.slug} style={styles.readyImage} />
          ) : null}
          <Text style={styles.readyTitleSerif}>{sessionTitle}</Text>
          <Text style={styles.readySub}>
            {durationMinutes} min · {sequence.length} poses
          </Text>
          <Text style={styles.readyBenefit}>{sessionBenefitHeadline}</Text>
          {firstPose ? (
            <Text style={styles.readyPose}>Opens with {firstPose.english_name}</Text>
          ) : null}
          <Text style={styles.readySafety}>
            Move at your own pace — tap i during practice for full pose instructions.
          </Text>
          <TouchableOpacity
            style={styles.readyBtn}
            onPress={() => {
              setSessionStarted(true)
              setInterludeOpen(true)
            }}
            activeOpacity={0.88}
          >
            <Text style={styles.readyBtnText}>Start session</Text>
          </TouchableOpacity>
        </View>
        {resetCtx ? (
          <ResetFlowNextButton
            floating
            onPress={resetNext}
            label={resetCtx.canGoNext ? 'Next session' : 'Finish flow'}
          />
        ) : null}
      </SafeAreaView>
    )
  }

  if (state === 'complete') {
    return (
      <SessionCompleteStudio
        title={sessionTitle}
        durationMinutes={durationMinutes}
        streak={currentStreak}
        modality="yoga"
        onRestart={handleRestart}
        onExit={handleExitComplete}
        exitLabel={
          programId === 'morning' && programStepIndex === 0
            ? 'Continue to step 2'
            : resetHasMoreSteps
            ? 'Continue to next step'
            : 'Back to Yoga'
        }
      />
    )
  }

  const isPlaying = state === 'playing' || state === 'rest' || state === 'side_switch'

  return (
    <View style={styles.sessionRoot}>
      <SessionAtmosphereBackground width={windowWidth} height={windowHeight} />
      <SafeAreaView style={styles.safeSession} edges={['top', 'bottom']}>
        <View
          style={[styles.topBar, { paddingTop: insets.top > 0 ? 0 : 8 }]}
          pointerEvents="box-none"
        >
          <SessionProgressBar
            progress={totalProgress}
            color={color}
            marginBottom={YogaTheme.session.progressGap}
          />
          <View style={styles.topBarRow} pointerEvents="box-none">
            <HeaderBackButton
              onPress={handleExitSession}
              color={YogaTheme.textPrimary}
              accessibilityLabel="Leave session"
            />
            <View style={styles.progressPill} pointerEvents="none">
              <Text style={styles.progressPillText}>
                {currentPoseIndex + 1} / {sequence.length}
              </Text>
            </View>
            <Text style={styles.topBarTitle} numberOfLines={1} pointerEvents="none">
              {sessionTitle}
            </Text>
            <View style={styles.headerActions}>
              <SessionHeaderButton
                bare
                icon="close"
                onPress={handleExitSession}
                accessibilityLabel="Exit session"
                iconColor={YogaTheme.textPrimary}
              />
            </View>
          </View>
        </View>

        <View style={[styles.sessionBody, isResting && styles.sessionBodyRest]}>
          <View style={styles.stage} onLayout={onStageLayout}>
            {currentPose && !isResting ? (
              <YogaExerciseScene
                poseSlug={currentPose.slug}
                englishName={currentPose.english_name}
                poseCategory={currentPose.category}
                availableWidth={sceneWidth}
                availableHeight={sceneHeight}
                fadeAnim={fadeAnim}
              />
            ) : null}
            {isSideSwitch ? (
              <View style={styles.sideBanner}>
                <Text style={styles.sideBannerText}>Switch to your other side</Text>
              </View>
            ) : null}
          </View>

          {currentPose && !isResting ? (
            <View style={styles.poseNameSlot}>
              <Text style={styles.poseNameText} numberOfLines={2}>
                {currentPose.english_name}
              </Text>
              <InfoIconButton
                onPress={() => setInfoOpen(true)}
                color={YogaSessionTheme.accent}
                size={24}
                accessibilityLabel="Open full pose information"
              />
            </View>
          ) : null}

          <View style={[styles.dock, isResting && styles.dockHidden]}>
            {showModTiers && (
              <View style={styles.modRow}>
                {(['easier', 'standard', 'harder'] as ModTier[]).map((t) => (
                  <TouchableOpacity
                    key={t}
                    onPress={() => setModTier(t)}
                    style={[styles.modPill, modTier === t && { backgroundColor: color }]}
                  >
                    <Text style={[styles.modPillText, modTier === t && styles.modPillTextOn]}>
                      {t === 'easier' ? 'Easier' : t === 'standard' ? 'Standard' : 'Harder'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <SessionControlStrip
              progress={progress}
              timeRemaining={timeRemaining}
              isResting={isResting}
              restTimeRemaining={restTimeRemaining}
              isSideSwitch={isSideSwitch}
              sideSwitchRemaining={sideSwitchRemaining}
              ringSize={ringSize}
              onPrevious={previous}
              onPlayPause={isPlaying ? pause : play}
              onNext={next}
              isPlaying={isPlaying}
              canGoPrevious={currentPoseIndex > 0}
              accentColor={color}
              variant="session"
            />

            <UpNextBanner pose={nextPose} compact />
          </View>

          {isResting && nextPose && !interludeOpen ? (
            <View style={styles.restOverlay}>
              <Text style={styles.restEyebrow}>GET READY</Text>
              <Text style={styles.restCount}>{restTimeRemaining}</Text>
              <Text style={styles.restNext}>Next · {nextPose.english_name}</Text>
            </View>
          ) : null}

          {interludeOpen ? (
            <BreatheInterlude
              backgroundColor={YogaTheme.canvas}
              sub={firstPose ? `First pose · ${firstPose.english_name}` : undefined}
              onComplete={() => {
                setInterludeOpen(false)
                play()
              }}
            />
          ) : null}
        </View>

        {resetCtx ? (
          <ResetFlowNextButton
            floating
            onPress={handleResetNext}
            label={resetCtx.canGoNext ? 'Next session' : 'Finish flow'}
            style={styles.nextSessionLive}
          />
        ) : null}

        <PoseInfoSheet
          visible={infoOpen}
          title={currentPose?.english_name ?? 'Pose'}
          onClose={() => setInfoOpen(false)}
        >
          {currentPose ? <PoseDetailModalContent pose={currentPose} /> : null}
        </PoseInfoSheet>
      </SafeAreaView>
    </View>
  )
}

function PoseDetailModalContent({ pose }: { pose: YogaPose }) {
  const showSteps = shouldShowModalSteps(pose)
  const hasBenefits = !!pose.pose_benefits?.trim()
  const hasAlignment = pose.alignment_cues.length > 0
  const hasMuscles = pose.target_muscles.length > 0
  const hasProps = (pose.props_needed?.length ?? 0) > 0
  const hasContraindications = pose.contraindications.length > 0

  return (
    <>
      <PoseIllustration
        poseSlug={pose.slug}
        englishName={pose.english_name}
        style={styles.modalImg}
      />

      <Text style={styles.modalSection}>About this pose</Text>
      <Text style={styles.modalBody}>{pose.pose_description}</Text>

      {showSteps && (
        <>
          <Text style={styles.modalSection}>Step-by-step</Text>
          {pose.instructions.map((step, i) => (
            <Text key={i} style={styles.modalBody}>
              {i + 1}. {step}
            </Text>
          ))}
        </>
      )}

      {hasAlignment && (
        <>
          <Text style={styles.modalSection}>Key points</Text>
          {pose.alignment_cues.map((cue, i) => (
            <Text key={i} style={styles.modalBody}>
              • {cue}
            </Text>
          ))}
        </>
      )}

      {hasMuscles && (
        <>
          <Text style={styles.modalSection}>Target muscles</Text>
          <View style={styles.chipRow}>
            {pose.target_muscles.map((m) => (
              <View key={m} style={styles.chip}>
                <Text style={styles.chipText}>{m}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      {hasProps && (
        <>
          <Text style={styles.modalSection}>Props</Text>
          <Text style={styles.modalBody}>{pose.props_needed!.join(', ')}</Text>
        </>
      )}

      {hasBenefits && (
        <>
          <Text style={styles.modalSection}>Benefits</Text>
          <Text style={styles.modalBody}>{pose.pose_benefits}</Text>
        </>
      )}

      <Text style={styles.modalSection}>Take care if…</Text>
      {hasContraindications ? (
        pose.contraindications.map((c, i) => (
          <Text key={i} style={styles.modalBody}>
            • {c}
          </Text>
        ))
      ) : (
        <Text style={styles.modalBody}>Listen to your body and modify as needed.</Text>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  restOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: YogaTheme.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 40,
    elevation: 40,
  },
  restEyebrow: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: YogaTheme.textMuted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  restCount: {
    fontFamily: NumericFonts.extraBold,
    fontSize: 72,
    color: YogaTheme.textPrimary,
    letterSpacing: -2,
  },
  restNext: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.accent,
    marginTop: 14,
  },

  topBar: {
    paddingHorizontal: 16,
    zIndex: 50,
    elevation: 50,
    position: 'relative',
  },
  sessionBody: {
    flex: 1,
    position: 'relative',
    zIndex: 1,
  },
  sessionBodyRest: {
    backgroundColor: YogaTheme.canvas,
  },
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sessionRoot: {
    position: 'relative',
    flex: 1,
    backgroundColor: '#F3EEE4',
    overflow: 'hidden',
  },
  safeSession: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  topBarTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: YogaTheme.textPrimary,
  },
  stage: {
    flex: 1,
    minHeight: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 8,
    paddingTop: 4,
    overflow: 'visible',
  },
  poseNameSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingTop: 4,
    paddingBottom: 2,
  },
  poseNameText: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 22,
    fontWeight: '700',
    color: YogaSessionTheme.poseName,
    letterSpacing: -0.4,
    textAlign: 'center',
    maxWidth: '82%',
  },
  coachLine: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: YogaTheme.textPrimary,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 14,
    paddingHorizontal: 12,
  },
  benefitLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
    paddingHorizontal: 16,
  },
  dock: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  dockHidden: {
    opacity: 0,
    pointerEvents: 'none',
  },
  instructionLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textSecondary,
    lineHeight: 19,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  instructionMore: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: YogaTheme.accent,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 6,
  },

  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  safeDark: { flex: 1, backgroundColor: YogaTheme.canvas },
  nextSessionLive: {
    bottom: 168,
  },
  readySafe: {
    flex: 1,
    backgroundColor: YogaTheme.canvas,
  },
  readyContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  readyTitleSerif: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 32,
    color: YogaTheme.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  readyBenefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
    marginBottom: 8,
    paddingHorizontal: 12,
  },
  progressPill: {
    backgroundColor: 'rgba(255, 251, 246, 0.55)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(26, 43, 37, 0.08)',
  },
  progressPillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: YogaTheme.textPrimary,
  },
  hero: {
    position: 'relative',
    marginTop: 0,
    paddingTop: 0,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
    backgroundColor: 'transparent',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 44,
  },
  headerRowInset: {
    paddingHorizontal: YogaTheme.spacing.lg,
  },
  poseCounterText: {
    fontSize: 13,
    color: YogaTheme.textMuted,
    fontWeight: '600',
    textShadowColor: 'rgba(244, 246, 249, 0.95)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scroll: { flex: 1, backgroundColor: YogaTheme.canvas },
  sideBanner: {
    backgroundColor: YogaTheme.warningSoft,
    paddingVertical: 8,
    paddingHorizontal: YogaTheme.spacing.md,
    marginTop: YogaTheme.spacing.sm,
    marginHorizontal: YogaTheme.spacing.lg,
    borderRadius: YogaTheme.radius.sm,
    borderWidth: 1,
    borderColor: YogaTheme.journeyGold,
  },
  sideBannerText: {
    color: YogaTheme.warning,
    fontWeight: '700',
    textAlign: 'center',
    fontSize: 13,
  },
  coachingBlock: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginTop: YogaTheme.spacing.sm,
    paddingHorizontal: 4,
    gap: 6,
  },
  coachingBenefit: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: YogaTheme.accent,
    textAlign: 'center',
    lineHeight: 18,
  },
  coachingText: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  modRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: YogaTheme.spacing.md,
    marginTop: YogaTheme.spacing.sm,
  },
  modPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.border,
  },
  modPillText: { fontSize: 12, fontWeight: '600', color: YogaTheme.textSecondary },
  modPillTextOn: { color: YogaTheme.textPrimary },
  completeSafe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: YogaTheme.canvas,
  },
  completeIcon: { marginBottom: 16 },
  completeTitle: { fontSize: 28, fontWeight: '700', color: YogaTheme.text, marginBottom: 6 },
  completeSub: { fontSize: 15, color: YogaTheme.textSecondary, marginBottom: 32 },
  restartBtn: {
    backgroundColor: YogaTheme.accent,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: YogaTheme.radius.pill,
    marginBottom: 16,
  },
  restartText: { color: YogaTheme.textPrimary, fontWeight: '600', fontSize: 16 },
  exitCompleteText: { fontSize: 15, color: YogaTheme.textMuted },
  modalImg: { width: '100%', height: 180, marginBottom: 12 },
  modalSection: {
    fontSize: 13,
    fontWeight: '700',
    color: YogaTheme.accent,
    marginTop: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalBody: { fontSize: 15, color: YogaTheme.textSecondary, lineHeight: 22, marginBottom: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  chip: {
    backgroundColor: YogaTheme.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: YogaTheme.radius.pill,
  },
  chipText: { fontSize: 12, color: YogaTheme.accent, fontWeight: '600' },
  readyImage: { width: 200, height: 200, marginBottom: 24 },
  readyPhoto: {
    width: '100%',
    maxWidth: 360,
    height: 200,
    borderRadius: 24,
    marginBottom: 24,
    alignSelf: 'center',
  },
  readyTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: YogaTheme.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  readySub: {
    fontSize: 15,
    color: YogaTheme.textSecondary,
    marginBottom: 8,
  },
  readyPose: {
    fontSize: 14,
    color: YogaTheme.textMuted,
    marginBottom: 32,
    textAlign: 'center',
  },
  readySafety: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: YogaTheme.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 14,
    paddingHorizontal: 24,
  },
  readyBtn: {
    backgroundColor: HomeStudioTheme.forest,
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: YogaTheme.radius.pill,
  },
  readyBtnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
})
