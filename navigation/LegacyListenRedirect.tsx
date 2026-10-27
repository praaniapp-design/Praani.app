/** Retired routes: anything landing on an old screen is sent to its workplace-reset equivalent. */
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React, { useEffect } from 'react'
import { View } from 'react-native'
import type { MainStackParamList } from '../types'
import Theme from '../constants/theme'

type Target = 'ResetExplore' | 'MindFlow' | 'Main' | 'DeskYoga'

export function makeRedirect(target: Target) {
  function Redirect(): React.ReactElement {
    const nav = useNavigation<StackNavigationProp<MainStackParamList>>()
    useEffect(() => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const n = nav as any
      if (target === 'MindFlow') n.replace('MindFlow', { entry: 'home' })
      else if (target === 'DeskYoga') n.replace('GuidedVideoHome', { library: 'yoga' })
      else n.replace(target)
    }, [nav])
    return <View style={{ flex: 1, backgroundColor: Theme.color.bg }} />
  }
  Redirect.displayName = `RedirectTo${target}`
  return Redirect
}

export const LegacyListenRedirect = makeRedirect('ResetExplore')
export const RedirectToMind = makeRedirect('MindFlow')
export const RedirectToHome = makeRedirect('Main')
export const RedirectToDeskYoga = makeRedirect('DeskYoga')
