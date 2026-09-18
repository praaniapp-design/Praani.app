import type { StackNavigationProp } from '@react-navigation/stack'
import { CommonActions } from '@react-navigation/native'
import { Platform } from 'react-native'
import type { MainStackParamList } from '../types'
import { rootNavigationRef } from '../navigation/rootNavigationRef'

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

/** Nested nav state that always opens the Home tab + HomeScreen. */
function mainHomeState() {
  return {
    index: 0,
    routes: [
      {
        name: 'Main' as const,
        state: {
          index: 0,
          routes: [
            {
              name: 'Home' as const,
              state: {
                index: 0,
                routes: [{ name: 'HomeScreen' as const }],
              },
            },
          ],
        },
      },
    ],
  }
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

function clearWebPathToHome(): void {
  // Web linking: leftover path (claim, OTP, breathe, …) can remount the wrong screen after reset.
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return
  }
  const { pathname, search } = window.location
  if (pathname !== '/' || search) {
    window.history.replaceState(window.history.state, '', '/')
  }
}

/**
 * Always land on Home — use after successful sign-in / claim so back stack
 * cannot trap the user. Nested `state` is required so the Home tab + HomeScreen
 * mount (params alone can leave another tab selected on web).
 */
export function resetToMainHome(
  navigation?: Pick<StackNavigationProp<MainStackParamList>, 'dispatch' | 'navigate'>
): void {
  // Clear URL first so linking cannot snap back onto the prior screen.
  clearWebPathToHome()

  // Prefer the root container ref so we clear claim / membership / OTP from the whole tree.
  if (rootNavigationRef.isReady()) {
    rootNavigationRef.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'Root',
            state: mainHomeState(),
          },
        ],
      })
    )
  }

  // Also reset from the local navigator when provided (covers nested OTP / claim stacks).
  if (navigation) {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: mainHomeState().routes,
      })
    )
  }
}

/** Navigate to Home and wipe claim/membership from the stack + URL. */
export function goToMainHome(
  navigation?: Pick<StackNavigationProp<MainStackParamList>, 'dispatch' | 'navigate' | 'canGoBack'>
): void {
  resetToMainHome(navigation)
}

/** Header / hub back to main tabs without requiring stack history. */
export function navigateToMain(
  navigation: Pick<StackNavigationProp<MainStackParamList>, 'navigate'>
): void {
  clearWebPathToHome()
  navigation.navigate('Main', MAIN_TABS)
}
