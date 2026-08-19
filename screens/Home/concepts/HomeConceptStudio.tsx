import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import React, { useCallback } from 'react'
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { HomeModalityId } from '../../../components/home/concepts/homeConceptData'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { StudioHeader } from '../../../components/home/studio/StudioHeader'
import { StudioMarketingHero } from '../../../components/home/studio/StudioMarketingHero'
import { StudioModalityRow } from '../../../components/home/studio/StudioModalityRow'
import { StudioMoodCheckIn } from '../../../components/home/studio/StudioMoodCheckIn'
import { StudioVitalStrip } from '../../../components/home/studio/StudioVitalStrip'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { tabBarFloatingBottomInset } from '../../../constants/TabTheme'
import { getDailyFlowForWeekday } from '../../../data/dailyFlowWeek'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import { useAppSelector } from '../../../hooks/useAppSelector'
import { useEntitlements } from '../../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import type { HomeParamList, MainStackParamList } from '../../../types'
import { startResetFlow } from '../../../utils/resetFlowNavigation'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

/**
 * Premium Studio Home — marketing-grade landing with photo hero,
 * mood check-in, animated modality tiles, and vital progress strip.
 */
export default function HomeConceptStudio({ navigation: _navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const dispatch = useAppDispatch()
  const navigation = useNavigation()
  const { height: windowHeight } = useWindowDimensions()
  const { displayName } = useEntitlements()
  const { navigateMain, openModality, openCheckIn } = useHomeConceptNav()
  const { dayPhase, currentStreak, minutesToday, goalMinutes, daysThisWeek, todayCheckin } =
    useHomeConceptState()
  const dailyFlowMode = useAppSelector((s) => s.dailyRoutine.dailyFlowMode)
  const compact = windowHeight < 700

  const scrollY = useSharedValue(0)

  const onStartDailyFlow = useCallback(
    (weekdayIndex: number) => {
      const flow = getDailyFlowForWeekday(weekdayIndex)
      const mainNav =
        (navigation.getParent() as StackNavigationProp<MainStackParamList> | undefined) ??
        (navigation as unknown as StackNavigationProp<MainStackParamList>)

      startResetFlow(dispatch, mainNav, `daily-${flow.weekdayIndex}`, flow.steps)
    },
    [navigation, dispatch]
  )

  const openCustomize = useCallback(() => {
    navigateMain('DailyRoutineEditor', { editorTarget: 'dailyFlow' })
  }, [navigateMain])

  const handleModality = useCallback(
    (id: HomeModalityId) => {
      openModality(id)
    },
    [openModality]
  )

  const startMoodFlow = useCallback(
    (flow: { id: string; steps: import('../../../data/resetProtocols').DailyRoutineStep[] }) => {
      const mainNav =
        (navigation.getParent() as StackNavigationProp<MainStackParamList> | undefined) ??
        (navigation as unknown as StackNavigationProp<MainStackParamList>)
      startResetFlow(dispatch, mainNav, flow.id, flow.steps)
    },
    [navigation, dispatch]
  )

  const startRecommendation = useCallback(
    (route: keyof MainStackParamList, params?: object) => {
      navigateMain(route, params as MainStackParamList[typeof route])
    },
    [navigateMain]
  )

  return (
    <View style={styles.root}>
      <View style={styles.frame}>
        <HomeConceptShell
          backgroundColor="transparent"
          contentStyle={{
            paddingTop: insets.top + 8,
            paddingBottom: tabBarFloatingBottomInset(insets, 24),
          }}
          scrollY={scrollY}
        >
          <StudioHeader
            dayPhase={dayPhase}
            displayName={displayName}
            currentStreak={currentStreak}
            compact={compact}
          />

          <StudioMarketingHero
            dayPhase={dayPhase}
            onStart={onStartDailyFlow}
            onCustomize={openCustomize}
            flowModeLabel={dailyFlowMode === 'custom' ? 'Custom' : 'Suggested'}
            compact={compact}
          />

          <StudioMoodCheckIn
            todayCheckin={todayCheckin}
            onFullCheckIn={openCheckIn}
            onStartMoodFlow={startMoodFlow}
            onStartRecommendation={startRecommendation}
            compact={compact}
          />

          <StudioModalityRow onSelectModality={handleModality} compact={compact} />

          <StudioVitalStrip
            minutesToday={minutesToday}
            goalMinutes={goalMinutes}
            currentStreak={currentStreak}
            daysThisWeek={daysThisWeek}
            compact={compact}
          />
        </HomeConceptShell>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: HomeStudioTheme.canvas,
    paddingHorizontal: 12,
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECE7',
    ...Platform.select({
      ios: {
        shadowColor: '#1A2B25',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.08,
        shadowRadius: 60,
      },
      android: { elevation: 8 },
      web: { boxShadow: '0 20px 60px rgba(26,43,37,0.08)' },
      default: {},
    }),
  },
})
