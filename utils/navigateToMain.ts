import type { StackNavigationProp } from '@react-navigation/stack'
import type { MainStackParamList } from '../types'

type MainNav = Pick<StackNavigationProp<MainStackParamList>, 'navigate' | 'canGoBack' | 'goBack'>

const MAIN_TABS: {
  screen: 'Home'
  params: { screen: 'HomeScreen' }
} = {
  screen: 'Home',
  params: { screen: 'HomeScreen' },
}

/** Leave a session screen when the stack may be empty (deep link). */
export function leaveToMainOrBack(navigation: MainNav): void {
  if (navigation.canGoBack()) {
    navigation.goBack()
    return
  }
  navigation.navigate('Main', MAIN_TABS)
}

/** Header / hub back to main tabs without requiring stack history. */
export function navigateToMain(
  navigation: Pick<StackNavigationProp<MainStackParamList>, 'navigate'>
): void {
  navigation.navigate('Main', MAIN_TABS)
}
