import { StackNavigationProp } from '@react-navigation/stack'
import React from 'react'
import HomeConceptEditorial from './concepts/HomeConceptEditorial'
import type { HomeParamList } from '../../types'

interface Props {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

/** Main Home tab — Editorial concept (magazine layout) */
export default function Home({ navigation }: Props): React.ReactElement {
  return <HomeConceptEditorial navigation={navigation} isMainTab />
}
