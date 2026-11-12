import { NavigationContainer, DefaultTheme } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import * as React from 'react'
import { ColorSchemeName } from 'react-native'

import NotFoundScreen from '../screens/NotFoundScreen'
import { RootStackParamList } from '../types'
import { OnboardingGate } from '../components/OnboardingGate'
// Order matters: read the Google result and the www→apex hand-off before anything rewrites the URL.
import '../services/auth/oauthReturn'
import '../utils/membershipReturn'
import '../utils/pendingEntryPath'
import LinkingConfiguration from './LinkingConfiguration'
import { rootNavigationRef } from './rootNavigationRef'
import { stackScreenOptions } from './stackScreenOptions'
import { initializeAnalytics, logEvent } from '../utils/analytics'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { installAudioGuard, onRouteChange } from '../services/audio/audioGuard'

installAudioGuard()

const PRAANI_NAV_THEME = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: PraaniTheme.canvas,
    card: PraaniTheme.card,
    text: PraaniTheme.ink,
    border: PraaniTheme.border,
    primary: PraaniTheme.primary,
  },
}

export default function Navigation({ colorScheme }: { colorScheme: ColorSchemeName }) {
  void colorScheme

  React.useEffect(() => {
    void initializeAnalytics()
  }, [])

  const handleNavigationStateChange = () => {
    const route = rootNavigationRef.getCurrentRoute()
    // Leaving a screen (back, browser back, tab switch) always stops its audio.
    onRouteChange(route?.key)
    const currentRouteName = route?.name
    void logEvent(currentRouteName ? `Screen:${currentRouteName}` : 'Screen:Unknown')
  }

  return (
    <NavigationContainer
      linking={LinkingConfiguration}
      theme={PRAANI_NAV_THEME}
      onStateChange={handleNavigationStateChange}
      ref={rootNavigationRef}
    >
      <RootNavigator />
    </NavigationContainer>
  )
}

// A root stack navigator is often used for displaying modals on top of all other content
// Read more here: https://reactnavigation.org/docs/modal
const Stack = createStackNavigator<RootStackParamList>()

function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, ...stackScreenOptions }}>
      <Stack.Screen name="Root" component={OnboardingGate} />
      <Stack.Screen name="NotFound" component={NotFoundScreen} options={{ title: 'Oops!' }} />
    </Stack.Navigator>
  )
}
