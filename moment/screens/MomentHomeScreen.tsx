/**
 * Moment sphere — separate screen (not embedded in Home scroll).
 * Time-based pickMoment + Yes / Not now → MomentSession player.
 */
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React, { useCallback } from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { MomentHomeZone } from '../../components/home/moment/MomentHomeZone'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../../components/navigation/StudioHubTabBar'
import { ScreenScrollView } from '../../components/ScreenScrollView'
import { HeaderBackButton } from '../../components/ui/HeaderBackButton'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { useAppSelector } from '../../hooks/useAppSelector'
import { useEntitlements } from '../../hooks/useEntitlements'
import type { MainStackParamList } from '../../types'
import { navigateToMain } from '../../utils/navigateToMain'

type Nav = StackNavigationProp<MainStackParamList, 'MomentHome'>

export default function MomentHomeScreen(): React.ReactElement {
  const navigation = useNavigation<Nav>()
  const insets = useSafeAreaInsets()
  const tabPad = useStudioHubTabBarPadding()
  const { displayName } = useEntitlements()
  const completedCount = useAppSelector((s) => s.yoga?.completedSessions?.length ?? 0)

  const navigateMain = useCallback(
    (route: string, params?: object) => {
      const go = navigation.navigate as unknown as (r: string, p?: object) => void
      go(route, params)
    },
    [navigation]
  )

  return (
    <View style={styles.root} testID="moment-home-screen">
      <ScreenScrollView
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, 12) + 8,
          paddingHorizontal: 20,
          paddingBottom: tabPad + 16,
        }}
      >
        <View style={styles.backRow}>
          <HeaderBackButton
            onPress={() => navigateToMain(navigation)}
            color={HomeStudioTheme.ink}
            accessibilityLabel="Back to Home"
          />
        </View>
        <MomentHomeZone
          displayName={displayName}
          completedCount={completedCount}
          navigateMain={navigateMain}
        />
      </ScreenScrollView>
      <StudioHubTabBar momentActive />
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: HomeStudioTheme.canvas,
  },
  backRow: {
    marginBottom: 4,
    alignSelf: 'flex-start',
  },
})
