import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
  useWindowDimensions,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { getYogaCourseById, MORNING_ROUTINE, POSE_MAP, YogaPose } from '../data/yoga-data'
import { resolveCourseSchedule } from '../data/yoga-courses'
import AppTheme from '../constants/AppTheme'
import YogaTheme from '../constants/YogaTheme'
import YogaSessionTheme from '../constants/YogaSessionTheme'
import { getSessionCoachingLine, truncatePoseBenefit } from '../utils/yogaSessionCoaching'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { SessionCompleteStudio } from '../components/premium/SessionCompleteStudio'
import { useSessionTimer } from '../hooks/useSessionTimer'
import { PoseCard } from '../components/yoga/PoseCard'
import { UpNextBanner } from '../components/yoga/UpNextBanner'
import { SessionProgressBar } from '../components/yoga/SessionProgressBar'
import { SessionControlStrip } from '../components/yoga/SessionControlStrip'
import { SessionInstructionCard } from '../components/yoga/SessionInstructionCard'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { SessionHeaderButton } from '../components/yoga/SessionHeaderButton'
import { PoseIllustration } from '../components/yoga/PoseIllustration'
import { PoseInfoSheet } from '../components/yoga/PoseInfoSheet'
import { useDispatch, useSelector } from 'react-redux'
import { store } from '../redux/store'
import type { AppDispatch } from '../redux/store'
import { ResetFlowNavBar } from '../components/reset/ResetFlowNavBar'
import { useResetFlowNav } from '../hooks/useResetFlowNav'
import { advanceResetFlow, shouldAdvanceResetFlow } from '../utils/resetFlowNavigation'
import { getProgramById, nextUnlockedProgramDay } from '../data/yoga-data'
import { completeProgramDay, completeSession } from '../redux/yogaSlice'
import type { RootState } from '../redux/store'
import type { MainStackParamList } from '../types'
import { canAccessCustomYogaSession } from '../services/billing/contentAccess'
import { usePaywall } from '../components/billing/BillingPaywallProvider'
import { Icon } from '../components/ui/Icon'

type ModTier = 'easier' | 'standard' | 'harder'

function getInstructionText(pose: YogaPose, modTier: ModTier): string {
  const mods = pose.modifications
  if (mods) {
    if (modTier === 'easier') return mods.easier
    if (modTier === 'harder') return mods.harder
    return mods.standard
  }
  return pose.pose_description
}

function shouldShowModalSteps(pose: YogaPose): boolean {
  if (pose.instructions.length < 2) return false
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
  const params = route.params
  const isCustom = !!params.customSession
  const { openPaywall } = usePaywall()
  const allowCustom = useSelector((s: RootState) => canAccessCustomYogaSession(s))

  useEffect(() => {
    if (!isCustom || allowCustom) return
    openPaywall()
    navigation.goBack()
  }, [isCustom, allowCustom, navigation, openPaywall])

  const programId = !isCustom && 'courseId' in params ? params.programId : undefined
  const programStepIndex = !isCustom && 'courseId' in params ? params.programStepIndex : undefined
  const course = !isCustom && params.courseId ? getYogaCourseById(params.courseId) : undefined
  const hasSession = isCustom || !!course
  const insets = useSafeAreaInsets()
  const { height: windowHeight, width: windowWidth } = useWindowDimensions()
  const ringSize = windowHeight < 700 ? 148 : 164
  const imageSize = Math.min(windowWidth * 0.8, windowHeight * 0.44, 400)

  const resetFlowParams =
    !isCustom && 'resetFlowId' in params && params.resetFlowId != null
      ? { resetFlowId: params.resetFlowId, resetStepIndex: params.resetStepIndex ?? 0 }
      : undefined

  const {
    ctx: resetCtx,
    onBack: resetBack,
    onNext: resetNext,
    onExit: resetExit,
  } = useResetFlowNav(resetFlowParams)

  const scrollBottomPadding = Math.max(insets.bottom, 8) + (resetCtx ? 128 : 40)

  const sequence = useMemo(() => {
    if (isCustom && params.customSession) return params.customSession.sequence
    if (course) return resolveCourseSchedule(course)
    return []
  }, [isCustom, course, params])

  const restBetweenPoses = isCustom
    ? params.customSession?.restBetweenPoses ?? 0
    : course?.rest_between_poses ?? 0
  const color = isCustom
    ? params.customSession?.colorAccent ?? YogaTheme.accent
    : course?.color_accent ?? YogaTheme.accent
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
  } = useSessionTimer(sequence, restBetweenPoses)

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
    if (state !== 'complete' || completedDispatch.current) return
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

  const instructionText = useMemo(
    () => (currentPose ? getInstructionText(currentPose, modTier) : ''),
    [currentPose, modTier]
  )

  const schedItem = sequence[currentPoseIndex]

  const coachingLine = useMemo(
    () => getSessionCoachingLine(schedItem, currentPose ?? null),
    [schedItem, currentPose]
  )

  const openingBenefitLine = useMemo(() => {
    if (currentPoseIndex !== 0 || !currentPose?.pose_benefits?.trim()) return null
    return truncatePoseBenefit(currentPose.pose_benefits)
  }, [currentPoseIndex, currentPose])

  const showModTiers = !!currentPose?.modifications

  const resetHasMoreSteps = resetCtx?.canGoNext ?? false

  const handleExitComplete = useCallback(() => {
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
    navigation.goBack()
  }, [navigation, programId, programStepIndex, resetFlowParams, dispatch])

  if (!hasSession) {
    return (
      <SafeAreaView style={styles.completeSafe} edges={['top', 'bottom']}>
        <Text style={styles.completeTitle}>Session not found</Text>
        <Text style={styles.completeSub}>
          This session may have been removed or the link is invalid.
        </Text>
        <HeaderBackButton onPress={() => navigation.goBack()} />
      </SafeAreaView>
    )
  }

  const firstPose = sequence[0] ? POSE_MAP[sequence[0].pose_slug] : null

  if (!sessionStarted && state !== 'complete') {
    return (
      <SafeAreaView style={styles.readySafe} edges={['top', 'bottom']}>
        <HeaderBackButton
          onPress={() => (resetCtx ? resetBack() : navigation.goBack())}
          style={{ alignSelf: 'flex-start' }}
        />
        {firstPose ? (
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
        <TouchableOpacity
          style={styles.readyBtn}
          onPress={() => {
            setSessionStarted(true)
            play()
          }}
          activeOpacity={0.88}
        >
          <Text style={styles.readyBtnText}>Begin session</Text>
        </TouchableOpacity>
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

  if (state === 'complete') {
    return (
      <SessionCompleteStudio
        title={sessionTitle}
        durationMinutes={durationMinutes}
        streak={currentStreak}
        modality="yoga"
        onRestart={restart}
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
    <SafeAreaView style={styles.safeDark} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: scrollBottomPadding }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <View
            style={[styles.heroOverlay, { paddingTop: insets.top + 4 }]}
            pointerEvents="box-none"
          >
            <SessionProgressBar
              progress={totalProgress}
              color={color}
              marginBottom={YogaTheme.session.progressGap}
            />
            <View style={[styles.headerRow, styles.headerRowInset]} pointerEvents="auto">
              <View style={styles.progressPill}>
                <Text style={styles.progressPillText}>
                  Pose {currentPoseIndex + 1} of {sequence.length}
                </Text>
              </View>
              <View style={styles.headerActions}>
                <SessionHeaderButton
                  bare
                  icon="information-circle-outline"
                  onPress={() => setInfoOpen(true)}
                  accessibilityLabel="Pose details"
                  iconColor={YogaSessionTheme.labelAccent}
                />
                <SessionHeaderButton
                  bare
                  icon="close"
                  onPress={() => (resetCtx ? resetExit() : navigation.goBack())}
                  accessibilityLabel="Exit session"
                />
              </View>
            </View>
          </View>

          {currentPose && (
            <PoseCard
              pose={currentPose}
              fadeAnim={fadeAnim}
              imageSize={imageSize}
              imageTopInset={0}
              variant="session"
            />
          )}
        </View>

        {isSideSwitch && (
          <View style={styles.sideBanner}>
            <Text style={styles.sideBannerText}>Switch to your other side</Text>
          </View>
        )}

        <SessionInstructionCard text={instructionText} variant="session" />

        {!isResting && !isSideSwitch && coachingLine ? (
          <View style={styles.coachingBlock}>
            {openingBenefitLine ? (
              <Text style={styles.coachingBenefit}>{openingBenefitLine}</Text>
            ) : null}
            <Text style={styles.coachingText}>{coachingLine}</Text>
          </View>
        ) : null}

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
      </ScrollView>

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

      <PoseInfoSheet
        visible={infoOpen}
        title={currentPose?.english_name ?? 'Pose'}
        onClose={() => setInfoOpen(false)}
      >
        {currentPose ? <PoseDetailModalContent pose={currentPose} /> : null}
      </PoseInfoSheet>
    </SafeAreaView>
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

      <Text style={styles.modalSection}>Safety</Text>
      <Text style={styles.modalBody}>
        {hasContraindications
          ? pose.contraindications.join(' · ')
          : 'Listen to your body and modify as needed.'}
      </Text>
    </>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  safeDark: { flex: 1, backgroundColor: AppTheme.dark.background },
  readySafe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: AppTheme.dark.background,
  },
  readyTitleSerif: {
    fontFamily: DisplayFonts.bold,
    fontSize: 32,
    color: AppTheme.dark.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  readyBenefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: AppTheme.dark.textSecondary,
    textAlign: 'center',
    marginBottom: 8,
    paddingHorizontal: 12,
  },
  progressPill: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  progressPillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: AppTheme.dark.text,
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
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: YogaTheme.spacing.sm },
  scroll: { flex: 1, backgroundColor: AppTheme.dark.background },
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
    color: YogaSessionTheme.labelAccent,
    textAlign: 'center',
    lineHeight: 18,
  },
  coachingText: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: YogaSessionTheme.coachingText,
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
  modPillTextOn: { color: '#fff' },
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
  restartText: { color: '#fff', fontWeight: '600', fontSize: 16 },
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
  readyBtn: {
    backgroundColor: YogaTheme.accent,
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: YogaTheme.radius.pill,
  },
  readyBtnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
})
