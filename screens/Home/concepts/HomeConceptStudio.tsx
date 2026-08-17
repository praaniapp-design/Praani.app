import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import React, { useCallback } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { HomeModalityId } from '../../../components/home/concepts/homeConceptData'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { HomeEveningBackdrop } from '../../../components/home/HomeEveningBackdrop'
import { StudioHeader } from '../../../components/home/studio/StudioHeader'
import { StudioMarketingHero } from '../../../components/home/studio/StudioMarketingHero'
import { StudioModalityRow } from '../../../components/home/studio/StudioModalityRow'
import { StudioMoodCheckIn } from '../../../components/home/studio/StudioMoodCheckIn'
import { StudioVitalStrip } from '../../../components/home/studio/StudioVitalStrip'
import { HomeInstallPromptCard } from '../../../components/home/HomeInstallPromptCard'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { tabBarFloatingBottomInset } from '../../../constants/TabTheme'
import { getDailyFlowForWeekday } from '../../../data/dailyFlowWeek'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import { useAppSelector } from '../../../hooks/useAppSelector'
import { useEntitlements } from '../../../hooks/useEntitlements'
import { usePwaInstall } from '../../../hooks/usePwaInstall'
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
  const { displayName } = useEntitlements()
  const { showHomeInstallCard } = usePwaInstall()
  const { navigateMain, openModality, openCheckIn } = useHomeConceptNav()
  const { dayPhase, currentStreak, minutesToday, goalMinutes, daysThisWeek, todayCheckin } =
    useHomeConceptState()
  const dailyFlowMode = useAppSelector((s) => s.dailyRoutine.dailyFlowMode)
  const customDailyFlowSteps = useAppSelector((s) => s.dailyRoutine.customDailyFlowSteps)

  const scrollY = useSharedValue(0)

  const backdropStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scrollY.value * -0.3 }],
  }))

  const onStartDailyFlow = useCallback(
    (weekdayIndex: number) => {
      const flow = getDailyFlowForWeekday(weekdayIndex)
      const mainNav =
        (navigation.getParent() as StackNavigationProp<MainStackParamList> | undefined) ??
        (navigation as unknown as StackNavigationProp<MainStackParamList>)

      const steps =
        dailyFlowMode === 'custom' && customDailyFlowSteps.length > 0
          ? customDailyFlowSteps
          : flow.steps

      startResetFlow(dispatch, mainNav, `daily-${flow.weekdayIndex}`, steps)
    },
    [navigation, dailyFlowMode, customDailyFlowSteps, dispatch]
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
      <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]} pointerEvents="none">
        <HomeEveningBackdrop phase={dayPhase} />
      </Animated.View>

      <HomeConceptShell
        backgroundColor="transparent"
        contentStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: tabBarFloatingBottomInset(insets, 24),
        }}
        scrollY={scrollY}
      >
        <StudioHeader dayPhase={dayPhase} displayName={displayName} currentStreak={currentStreak} />

        {showHomeInstallCard ? <HomeInstallPromptCard /> : null}

        <StudioMarketingHero
          dayPhase={dayPhase}
          onStart={onStartDailyFlow}
          onCustomize={openCustomize}
          flowModeLabel={dailyFlowMode === 'custom' ? 'Custom' : 'Suggested'}
        />

        <StudioMoodCheckIn
          todayCheckin={todayCheckin}
          onFullCheckIn={openCheckIn}
          onStartMoodFlow={startMoodFlow}
          onStartRecommendation={startRecommendation}
        />

        <StudioModalityRow onSelectModality={handleModality} />

        <StudioVitalStrip
          minutesToday={minutesToday}
          goalMinutes={goalMinutes}
          currentStreak={currentStreak}
          daysThisWeek={daysThisWeek}
        />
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
