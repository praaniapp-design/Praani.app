/**
 * Studio bottom bar for modality hub screens (Yoga / Breathe / Listen / Habits / Walk / Moment).
 * Not used on active session screens.
 * Center FAB opens Moment sphere (Walk is on Home modality row + Daily Flow).
 */
import * as React from 'react'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { tabBarFloatingBottomInset } from '../../constants/TabTheme'
import type { MainStackParamList } from '../../types'
import { StudioTabBarView } from './StudioTabBarView'
import type { StudioTabId } from './StudioTabBarView'

type Props = {
  /** Highlight Moment when already on the Moment sphere. */
  momentActive?: boolean
  /** @deprecated Center FAB is Moment — Walk no longer highlights the dock center. */
  walkActive?: boolean
  /** Dark-glass dock (Moment screen). */
  dark?: boolean
}

export function useStudioHubTabBarPadding(extra = 8): number {
  const insets = useSafeAreaInsets()
  return tabBarFloatingBottomInset(insets, extra)
}

export function StudioHubTabBar({
  momentActive = false,
  walkActive = false,
  dark = false,
}: Props): React.ReactElement {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>()
  // walkActive ignored for center highlight — Walk is not the center FAB anymore
  void walkActive
  const focused: StudioTabId | null = momentActive ? 'Moment' : null

  const goTab = (screen: 'Home' | 'Explore' | 'Progress' | 'Profile') => {
    if (screen === 'Home') {
      navigation.navigate('Main', { screen: 'Home', params: { screen: 'HomeScreen' } })
      return
    }
    navigation.navigate('Main', { screen })
  }

  const goMoment = () => {
    if (momentActive) {
      return
    }
    navigation.navigate('MomentHome')
  }

  return (
    <StudioTabBarView focused={focused} onPressTab={goTab} onPressMoment={goMoment} dark={dark} />
  )
}
