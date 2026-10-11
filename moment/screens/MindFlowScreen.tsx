/** Full-screen guided "What's on your mind?" flow (Moment, Home, onboarding entries). */
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ScreenScrollView } from '../../components/ScreenScrollView'
import type { MainStackParamList } from '../../types'
import { MindFlow } from '../components/reset/MindFlow'
import { RESET_PALETTE } from '../theme/resetPalette'
import { qaNow } from '../utils/qaNow'

type Nav = StackNavigationProp<MainStackParamList, 'MindFlow'>

const fixedNow = qaNow

export default function MindFlowScreen(): React.ReactElement {
  const navigation = useNavigation<Nav>()
  const route = useRoute<RouteProp<MainStackParamList, 'MindFlow'>>()
  const insets = useSafeAreaInsets()
  const [now] = React.useState(fixedNow)
  const exit = () =>
    navigation.canGoBack() ? navigation.goBack() : navigation.navigate('MomentHome')
  return (
    <View style={styles.root} testID="mind-flow-screen">
      <ScreenScrollView
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, 8),
          paddingBottom: insets.bottom + 16,
          flexGrow: 1,
        }}
      >
        <MindFlow onExit={exit} onboarding={route.params?.entry === 'onboarding'} now={now} />
      </ScreenScrollView>
    </View>
  )
}
const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: RESET_PALETTE.bg1 } })
