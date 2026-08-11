import { StackNavigationProp } from '@react-navigation/stack'
import React from 'react'
import HomeConceptStudio from './concepts/HomeConceptStudio'
import type { HomeParamList } from '../../types'

interface Props {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

/** Main Home tab — Premium Studio marketing home */
export default function Home({ navigation }: Props): React.ReactElement {
  return <HomeConceptStudio navigation={navigation} />
}
