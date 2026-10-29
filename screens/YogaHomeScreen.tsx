import React from 'react'
import { View } from 'react-native'
import type { StackNavigationProp } from '@react-navigation/stack'
import Theme from '../constants/theme'
import { YogaDailyHub } from '../components/yoga/YogaDailyHub'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaHome'>
}

/** Daily desk practice. Pose library and class grids stay behind More. */
export const YogaHomeScreen: React.FC<Props> = () => {
  const tabPad = useStudioHubTabBarPadding()
  return (
    <View style={{ flex: 1, backgroundColor: Theme.color.bg }}>
      <YogaDailyHub bottomInset={tabPad} />
      <StudioHubTabBar />
    </View>
  )
}
