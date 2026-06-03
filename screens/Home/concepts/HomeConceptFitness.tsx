import { StackNavigationProp } from '@react-navigation/stack'
import React from 'react'
import { HomeReadiness } from '../HomeReadiness'
import type { HomeParamList } from '../../../types'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeConceptFitness'>
}

/** Preview route — same Readiness UI with “back to compare” */
export default function HomeConceptFitness({ navigation }: Props): React.ReactElement {
  return <HomeReadiness navigation={navigation} isMainTab={false} />
}
