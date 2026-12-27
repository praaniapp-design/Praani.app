import { NavigationContainer, DefaultTheme } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import * as React from 'react'
import { ColorSchemeName } from 'react-native'

import NotFoundScreen from '../screens/NotFoundScreen'
import { RootStackParamList } from '../types'
import { OnboardingGate } from '../components/OnboardingGate'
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
      documentTitle={{
        formatter: (options, route) => {
          const label = options?.title
          if (label && label !== 'Root' && label !== 'Main') {
            return `${label} — Praani`
          }
          const name = route?.name
          if (!name || name === 'Root' || name === 'Main' || name === 'HomeScreen') {
            return 'Praani'
          }
          const titles: Record<string, string> = {
            ProfileScreen: 'You',
            AboutScreen: 'About',
            ManageDataScreen: 'Manage data',
            StatsScreen: 'Progress',
            KitJoin: 'Membership',
            PrivacyPromise: 'Privacy',
            Trust: 'Trust centre',
            Security: 'Security',
            Support: 'Help & support',
            GetHelp: 'Get real help',
            LegalDocument: 'Legal',
            MomentHome: 'Moment',
            ResetExplore: 'Resets',
            WalkHome: 'Walk',
            SoundTherapy: 'Sounds',
            Explore: 'Explore',
            Reads: 'Reads',
            Read: 'Read',
            PoseFlow: 'Yoga flow',
            Offline: 'Offline resets',
            Reminders: 'Reminders',
            SelfCheck: 'Self-check',
            NotFound: 'Page not found',
            MindFlow: "What's on your mind?",
            Program: 'Course',
            MomentNow: 'A minute now',
            Bookend: 'Start and close your day',
            DeskBody: 'Desk body',
            ParkThought: 'Park the thought',
            MeetingCoach: 'Before a meeting',
            Recap: 'Your recap',
            Stretches: 'Desk stretches',
            WorkWords: 'Work words',
            SleepKit: 'Sleep kit',
            Focus: 'Focus block',
            EnergyCheckIn: 'Check-in',
            Pranayama: 'Pranayama',
            LifeTracks: '30-day tracks',
            VoiceLanguage: 'Voice language',
            BreathingScreen: 'Breathe',
            BreathingTechniqueDetail: 'Breathe',
            BreathingSession: 'Breathe',
            YogaHome: 'Stretch',
            YogaBrowse: 'Yoga',
            YogaExplore: 'Yoga classes',
            YogaCourseDetail: 'Yoga class',
            YogaSessionBuilder: 'Build a session',
            YogaVoiceSession: 'Guided stretch',
            PoseLibrary: 'Poses',
            PoseDetail: 'Pose',
            GuidedVideoHome: 'Videos',
            HeadphoneClaim: 'Your earbuds',
            OtpVerify: 'Sign in',
            JoinInstall: 'Install Praani',
            HabitsHome: 'Habits',
            Sound: 'Sounds',
          }
          return titles[name] ? `${titles[name]} — Praani` : 'Praani'
        },
      }}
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
      <Stack.Screen
        name="NotFound"
        component={NotFoundScreen}
        options={{ title: 'Page not found' }}
      />
    </Stack.Navigator>
  )
}
