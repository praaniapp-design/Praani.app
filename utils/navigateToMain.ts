import type { StackNavigationProp } from '@react-navigation/stack'
import { CommonActions } from '@react-navigation/native'
import { Platform } from 'react-native'
import type { MainStackParamList } from '../types'
import { rootNavigationRef } from '../navigation/rootNavigationRef'

type MainNav = Pick<
  StackNavigationProp<MainStackParamList>,
  'navigate' | 'canGoBack' | 'goBack' | 'dispatch'
>

type NavNode = {
  getState?: () => { routeNames?: string[] }
  getParent?: () => unknown
}

/**
 * Home sits two navigators below Main (Home stack → tabs → Main).
 * `replace` does not bubble — Daily Flow from Home was firing REPLACE on the
 * tab/home stack, which React Navigation surfaces as a crash overlay.
 */
export function resolveMainStackNavigation<T>(navigation?: T | null): T {
  let current: unknown = navigation ?? undefined
  for (let depth = 0; depth < 8 && current; depth += 1) {
    const node = current as NavNode
    const names = node.getState?.()?.routeNames
    if (names?.includes('BreathingSession')) {
      return current as T
    }
    current = node.getParent?.()
  }
  return navigation as T
}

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
 *
 * Web: `goBack()` is often a no-op (deep link / replace / linking URL), which looks like
 * a crash — reset the stack and URL so the session actually unmounts.
 */
export function leaveToMainOrBack(navigation: MainNav): void {
  if (Platform.OS === 'web') {
    resetToMainHome(navigation)
    return
  }
  if (navigation.canGoBack()) {
    navigation.goBack()
    return
  }
  navigation.navigate('Main', MAIN_TABS)
}

/** Hub / library back: pop if there is a stack, otherwise land on Home. */
export function goBackOrHome(navigation: MainNav): void {
  if (navigation.canGoBack()) {
    navigation.goBack()
    return
  }
  resetToMainHome(navigation)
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

  // One reset only. Dispatching root AND a nested stack fights, flickers, and
  // can surface "action not handled" over a screen that already unmounted.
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
    return
  }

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
