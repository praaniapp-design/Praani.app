/**
 * Moment sphere screen (green FAB) — guided-reset routing: time hero, intent chips, player, outcome.
 */
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import Theme from '../../constants/night/theme'
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../../components/navigation/StudioHubTabBar'
import { ScreenScrollView } from '../../components/ScreenScrollView'
import type { MainStackParamList } from '../../types'
import { ResetFlow } from '../components/reset/ResetFlow'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { store } from '../../redux/store'
import { advanceResetFlow, shouldAdvanceResetFlow } from '../../utils/resetFlowNavigation'
import { qaNow } from '../utils/qaNow'

type Nav = StackNavigationProp<MainStackParamList, 'MomentHome'>

const fixedNow = qaNow

export default function MomentHomeScreen(): React.ReactElement {
  const navigation = useNavigation<Nav>()
  const route = useRoute<RouteProp<MainStackParamList, 'MomentHome'>>()
  const insets = useSafeAreaInsets()
  const tabPad = useStudioHubTabBarPadding()
  const [now] = React.useState(fixedNow)
  const dispatch = useAppDispatch()
  const p = route.params
  // Opened as a Daily Flow / reset-stack step: when the reset is done, move to the next step.
  const flow =
    p?.resetFlowId != null && p.resetStepIndex != null
      ? { resetFlowId: p.resetFlowId, resetStepIndex: p.resetStepIndex }
      : undefined
  const onFlowDone = flow
    ? () => {
        if (shouldAdvanceResetFlow(flow, store.getState())) {
          advanceResetFlow(dispatch, navigation as never, store.getState(), flow.resetStepIndex)
        } else {
          navigation.goBack()
        }
      }
    : undefined
  return (
    <View style={styles.root} testID="moment-home-screen">
      <ScreenScrollView
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: tabPad + 8, flexGrow: 1 }}
      >
        <ResetFlow
          key={route.params?.trackId ?? 'home'}
          initialTrackId={route.params?.trackId}
          openChips={route.params?.chips}
          onExplore={() => navigation.navigate('ResetExplore')}
          onOpenMind={() => navigation.navigate('MindFlow', { entry: 'moment' })}
          now={now}
          onDone={onFlowDone}
        />
      </ScreenScrollView>
      <StudioHubTabBar momentActive dark />
    </View>
  )
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: Theme.color.bg } })
