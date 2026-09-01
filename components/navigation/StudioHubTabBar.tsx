/**
 * Studio bottom bar for modality hub screens (Yoga / Breathe / Listen / Habits / Walk).
 * Not used on active session screens.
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
  /** Highlight Walk when already on the Walk hub. */
  walkActive?: boolean
}

export function useStudioHubTabBarPadding(extra = 8): number {
  const insets = useSafeAreaInsets()
  return tabBarFloatingBottomInset(insets, extra)
}

export function StudioHubTabBar({ walkActive = false }: Props): React.ReactElement {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>()
  const focused: StudioTabId | null = walkActive ? 'Walk' : null

  const goTab = (screen: 'Home' | 'Sound' | 'Progress' | 'Profile') => {
    if (screen === 'Home') {
      navigation.navigate('Main', { screen: 'Home', params: { screen: 'HomeScreen' } })
      return
    }
    navigation.navigate('Main', { screen })
  }

  const goWalk = () => {
    if (walkActive) {
      return
    }
    navigation.navigate('WalkHome')
  }

  return <StudioTabBarView focused={focused} onPressTab={goTab} onPressWalk={goWalk} />
}
