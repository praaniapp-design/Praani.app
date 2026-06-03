import { StackNavigationProp } from '@react-navigation/stack'
import React from 'react'
import { HomeReadiness } from './HomeReadiness'
import type { HomeParamList } from '../../types'

interface Props {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

/** Main Home tab — Readiness concept (rings + studio tiles) */
export default function Home({ navigation }: Props): React.ReactElement {
  return <HomeReadiness navigation={navigation} isMainTab />
}
