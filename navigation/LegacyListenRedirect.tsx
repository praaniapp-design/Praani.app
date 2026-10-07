/** Old Listen/meditation routes are retired — send anyone landing here to reset Explore. */
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React, { useEffect } from 'react'
import { View } from 'react-native'
import type { MainStackParamList } from '../types'
import { RESET_PALETTE } from '../moment/theme/resetPalette'

export function LegacyListenRedirect(): React.ReactElement {
  const nav = useNavigation<StackNavigationProp<MainStackParamList>>()
  useEffect(() => { nav.replace('ResetExplore') }, [nav])
  return <View style={{ flex: 1, backgroundColor: RESET_PALETTE.bg1 }} />
}
