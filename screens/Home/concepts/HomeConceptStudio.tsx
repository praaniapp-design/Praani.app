import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import React, { useCallback, useEffect, useState } from 'react'
import { StyleSheet, View, useWindowDimensions } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { HomeModalityId } from '../../../components/home/concepts/homeConceptData'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { StudioHeader } from '../../../components/home/studio/StudioHeader'
import { StudioModalityRow } from '../../../components/home/studio/StudioModalityRow'
import { StudioMoodCheckIn } from '../../../components/home/studio/StudioMoodCheckIn'
import { StudioStatsBar } from '../../../components/home/studio/StudioStatsBar'
import { StudioTodayBlock } from '../../../components/home/studio/StudioTodayBlock'
import { MembershipGuestStrip } from '../../../components/billing/MembershipGuestStrip'
import { MobileVerifyNudgeStrip } from '../../../components/billing/MobileVerifyNudgeStrip'
import { BillingSyncErrorStrip } from '../../../components/billing/BillingSyncErrorStrip'
import { CoachStrip } from '../../../components/home/coach/CoachStrip'
import { FirstOpenCoachHint } from '../../../components/home/coach/FirstOpenCoachHint'
import { HomeInstallRow } from '../../../components/pwa/HomeInstallRow'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { tabBarFloatingBottomInset } from '../../../constants/TabTheme'
import { getDailyFlowForWeekday } from '../../../data/dailyFlowWeek'
import { mondayBasedWeekdayIndex } from '../../../data/weeklyFeaturedPractice'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import { useAppSelector } from '../../../hooks/useAppSelector'
import { useEntitlements } from '../../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import {
  releaseDeferredFirstCompletion,
  selectShowMobileNudge,
} from '../../../redux/membershipPromptSlice'
import { isBillingExplicitlyDisabled } from '../../../services/billing/billingConfig'
import { selectPhoneTrust } from '../../../services/billing/phoneTrust'
import { store } from '../../../redux/store'
import type { HomeParamList, MainStackParamList } from '../../../types'
import type { HomeMoodPillId } from '../../../utils/homeMoodPills'
import { resolveMainStackNavigation } from '../../../utils/navigateToMain'
import { getTodayFlowSteps, startResetFlow } from '../../../utils/resetFlowNavigation'

import { HomeMindCard } from '../../../components/home/HomeMindCard'
import { takeMindOnboardPending } from '../../../moment/state/resetStore'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

/**
 * Premium Studio Home — app-grade daily anchor, mood check-in,
 * practice carousel, and inline stats.
 */
export default function HomeConceptStudio({ navigation: _navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const dispatch = useAppDispatch()
  const navigation = useNavigation()
  const dailyFlowMode = useAppSelector((s) => s.dailyRoutine.dailyFlowMode)
  const { height: windowHeight } = useWindowDimensions()
  const { displayName } = useEntitlements()
  const { navigateMain, openModality } = useHomeConceptNav()
  const { dayPhase, currentStreak, minutesToday, daysThisWeek, todayCheckin, completedSessions } =
    useHomeConceptState()
  const compact = windowHeight < 700

  const scrollY = useSharedValue(0)

  const onStartDailyFlow = useCallback(
    (weekdayIndex: number) => {
      const todayIdx = mondayBasedWeekdayIndex()
      const mainNav = resolveMainStackNavigation(
        navigation as unknown as StackNavigationProp<MainStackParamList>
      )

      if (dailyFlowMode === 'custom' && weekdayIndex === todayIdx) {
        const steps = getTodayFlowSteps(store.getState())
        startResetFlow(dispatch, mainNav, 'daily-custom', steps)
        return
      }

      const flow = getDailyFlowForWeekday(weekdayIndex)
      startResetFlow(dispatch, mainNav, `daily-${flow.weekdayIndex}`, flow.steps)
    },
    [navigation, dispatch, dailyFlowMode]
  )

  const openCustomize = useCallback(() => {
    navigateMain('DailyFlowComposer')
  }, [navigateMain])

  const handleModality = useCallback(
    (id: HomeModalityId) => {
      openModality(id)
    },
    [openModality]
  )

  const openMoodJourney = useCallback(
    (pillId: HomeMoodPillId) => {
      navigateMain('MoodJourney', { pillId })
    },
    [navigateMain]
  )

  const openMindTools = useCallback(() => {
    navigateMain('MindGuideHub')
  }, [navigateMain])

  const openCheckIn = useCallback(() => {
    navigateMain('CheckIn')
  }, [navigateMain])

  const openProgress = useCallback(() => {
    const tabNav = navigation.getParent()
    if (tabNav && 'navigate' in tabNav) {
      ;(tabNav as { navigate: (name: string) => void }).navigate('Progress')
    }
  }, [navigation])

  const [installAfterPractice, setInstallAfterPractice] = useState(false)
  const markFirstWeekSettled = useCallback(() => setInstallAfterPractice(true), [])

  const phoneTrust = useAppSelector(selectPhoneTrust)
  const isPro = useAppSelector((s) => s.billing.isPro)
  const homeStripDismissed = useAppSelector((s) => {
    const until = s.membershipPrompt.homeStripDismissedUntil
    return until != null && Date.now() < until
  })
  const showMobileNudge = useAppSelector(selectShowMobileNudge)
  const previewSoftGates = isBillingExplicitlyDisabled()
  // QA: never cold-Home commerce — kit/plans strip only after ≥1 practice complete
  const showPlansLine =
    !isPro && !homeStripDismissed && completedSessions.length >= 1

  // Onboarding hand-off: first interaction = guided reset (flag set when Welcome completes)
  useEffect(() => {
    void takeMindOnboardPending().then((v) => { if (v) navigateMain('MindFlow', { entry: 'onboarding' }) })
  }, [navigateMain])

  useEffect(() => {
    dispatch(releaseDeferredFirstCompletion())
  }, [dispatch])

  return (
    <View style={styles.root}>
      <HomeConceptShell
        backgroundColor="transparent"
        contentStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: tabBarFloatingBottomInset(insets, 6),
        }}
        scrollY={scrollY}
      >
        <StudioHeader
          dayPhase={dayPhase}
          displayName={displayName}
          currentStreak={currentStreak}
          completedSessions={completedSessions}
          daysThisWeek={daysThisWeek}
          compact={compact}
        />

        <HomeMindCard compact={compact} onPress={() => navigateMain('MindFlow', { entry: 'home' })} />

        {/* First-90s: coach before Daily Flow so dual path is above the fold */}
        <FirstOpenCoachHint compact={compact} />

        <StudioTodayBlock
          dayPhase={dayPhase}
          onStart={onStartDailyFlow}
          onCustomize={openCustomize}
          compact={compact}
        />

        <BillingSyncErrorStrip />

        {/* 7-day challenge under Daily Flow — Accept/Try, then Complete today */}
        <CoachStrip
          navigateMain={navigateMain}
          compact={compact}
          onFirstWeekSettled={markFirstWeekSettled}
        />
        <HomeInstallRow ready={installAfterPractice} />

        <StudioStatsBar
          minutesToday={minutesToday}
          currentStreak={currentStreak}
          daysThisWeek={daysThisWeek}
          onPressStreak={openProgress}
          compact={compact}
        />

        <StudioMoodCheckIn
          todayCheckin={todayCheckin}
          onOpenMoodJourney={openMoodJourney}
          onOpenFullCheckIn={openCheckIn}
          compact={compact}
        />

        <StudioModalityRow
          onSelectModality={handleModality}
          onOpenMindTools={openMindTools}
          compact={compact}
        />

        {showPlansLine ? <MembershipGuestStrip /> : null}
        {showMobileNudge && !previewSoftGates && !phoneTrust.isTrustedOnThisInstall ? (
          <MobileVerifyNudgeStrip />
        ) : null}
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: HomeStudioTheme.canvas,
  },
})
