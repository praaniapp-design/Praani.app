import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import React, { useCallback, useMemo, useState } from 'react'
import { StyleSheet, View, useWindowDimensions } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { MomentHomeZone } from '../../../components/home/moment/MomentHomeZone'
import { WebDiv } from '../../../moment/components/WebDiv'
import { MembershipGuestStrip } from '../../../components/billing/MembershipGuestStrip'
import { MobileVerifyNudgeStrip } from '../../../components/billing/MobileVerifyNudgeStrip'
import { BillingSyncErrorStrip } from '../../../components/billing/BillingSyncErrorStrip'
import { HomeInstallRow } from '../../../components/pwa/HomeInstallRow'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { StudioMoodCheckIn } from '../../../components/home/studio/StudioMoodCheckIn'
import { StudioModalityRow } from '../../../components/home/studio/StudioModalityRow'
import { StudioStatsBar } from '../../../components/home/studio/StudioStatsBar'
import { tabBarFloatingBottomInset } from '../../../constants/TabTheme'
import { useAppSelector } from '../../../hooks/useAppSelector'
import { useEntitlements } from '../../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import { selectShowMobileNudge } from '../../../redux/membershipPromptSlice'
import { selectPhoneTrust } from '../../../services/billing/phoneTrust'
import type { HomeParamList } from '../../../types'
import type { HomeMoodPillId } from '../../../utils/homeMoodPills'
import type { HomeModalityId } from '../../../components/home/concepts/homeConceptData'
import { bandFromDate } from '../../../moment/theme/tokens'
import { resolvePalette } from '../../../moment/theme/tokens'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

/**
 * Home — Moment first-half (orb + Yes/Not now) on green studio palette, merged in place.
 * One scroll: Moment zone then lower Home (stats / mood / modalities / plans) + studio dock.
 * Bottom dock (Home · Sounds · Walk · Progress · Profile) unchanged via StudioBottomPanel.
 */
export default function HomeConceptStudio({ navigation: _navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const { height: windowHeight } = useWindowDimensions()
  const { displayName } = useEntitlements()
  const { navigateMain, openModality } = useHomeConceptNav()
  const { currentStreak, minutesToday, daysThisWeek, todayCheckin, completedSessions } =
    useHomeConceptState()
  const compact = windowHeight < 700

  const scrollY = useSharedValue(0)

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
  // Show install nudge after first Moment session pathway is used (stats still visible)
  const markFirstWeekSettled = useCallback(() => setInstallAfterPractice(true), [])
  void markFirstWeekSettled

  const phoneTrust = useAppSelector(selectPhoneTrust)
  const isPro = useAppSelector((s) => s.billing.isPro)
  const homeStripDismissed = useAppSelector((s) => {
    const until = s.membershipPrompt.homeStripDismissedUntil
    return until != null && Date.now() < until
  })
  const showMobileNudge = useAppSelector(selectShowMobileNudge)
  const showPlansLine = !isPro && !homeStripDismissed

  const completedCount = completedSessions.length
  const band = bandFromDate()
  const palette = useMemo(() => resolvePalette(band, false), [band])

  const navigateMoment = useCallback(
    (route: string, params?: object) => {
      navigateMain(route as never, params as never)
      if (completedCount === 0) {
        setInstallAfterPractice(true)
      }
    },
    [navigateMain, completedCount]
  )

  return (
    <View style={[styles.root, { backgroundColor: palette.bg1 }]}>
      <HomeConceptShell
        backgroundColor="transparent"
        contentStyle={{
          paddingTop: insets.top + 4,
          paddingBottom: tabBarFloatingBottomInset(insets, 6),
        }}
        scrollY={scrollY}
      >
        <MomentHomeZone
          displayName={displayName}
          completedCount={completedCount}
          navigateMain={navigateMoment}
        />

        <WebDiv className="praani-soft-in-late" style={styles.lower}>
          <BillingSyncErrorStrip />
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
          {showMobileNudge && !phoneTrust.isTrustedOnThisInstall ? <MobileVerifyNudgeStrip /> : null}
        </WebDiv>
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  lower: {
    marginTop: 6,
    paddingTop: 4,
  },
})
