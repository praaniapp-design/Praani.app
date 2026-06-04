import React from 'react'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HomeQuickStartStrip } from '../HomeQuickStartStrip'
import type { DayPhase } from '../../../utils/homeTheme'
import type { MainStackParamList } from '../../../types'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'

type Props = {
  phase: DayPhase
  theme?: 'light' | 'dark'
}

/** Quick-start chips wired to main stack navigation. */
export function HomeConceptQuickStrip({ phase, theme = 'light' }: Props): React.ReactElement {
  const { navigateMain } = useHomeConceptNav()
  const navigation = {
    navigate: (name: keyof MainStackParamList, params?: object) =>
      navigateMain(name, params as never),
  } as unknown as StackNavigationProp<MainStackParamList>

  return <HomeQuickStartStrip phase={phase} navigation={navigation} theme={theme} />
}
