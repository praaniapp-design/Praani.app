import type { StackNavigationProp } from '@react-navigation/stack'
import { CommonActions } from '@react-navigation/native'
import type { MainStackParamList } from '../types'

type MainNav = Pick<
  StackNavigationProp<MainStackParamList>,
  'navigate' | 'canGoBack' | 'goBack' | 'dispatch'
>

const MAIN_TABS: {
  screen: 'Home'
  params: { screen: 'HomeScreen' }
} = {
  screen: 'Home',
  params: { screen: 'HomeScreen' },
}

/**
 * Leave a live session without pushing a hub on top of it.
 * Pushing YogaHome / WalkHome over a mounted session leaves timers and audio running.
 */
export function leaveToMainOrBack(navigation: MainNav): void {
  if (navigation.canGoBack()) {
    navigation.goBack()
    return
  }
  navigation.navigate('Main', MAIN_TABS)
}

/** Always land on Home — use after successful sign-in so back stack cannot trap the user. */
export function resetToMainHome(
  navigation: Pick<StackNavigationProp<MainStackParamList>, 'dispatch'>
): void {
  navigation.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [{ name: 'Main', params: MAIN_TABS }],
    })
  )
}

/** Header / hub back to main tabs without requiring stack history. */
export function navigateToMain(
  navigation: Pick<StackNavigationProp<MainStackParamList>, 'navigate'>
): void {
  navigation.navigate('Main', MAIN_TABS)
}
