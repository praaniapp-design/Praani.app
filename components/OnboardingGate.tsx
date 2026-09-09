import React from 'react'
import { useAppSelector } from '../hooks/useAppSelector'
import OnboardingFlow from '../screens/Onboarding'
import MainNavigator from '../navigation/MainNavigator'

/** First launch only. Guests can skip name and mobile and still enter the studio. */
export function OnboardingGate() {
  const moodComplete = useAppSelector((s) => s.mood?.onboardingComplete ?? false)
  const deviceComplete = useAppSelector((s) => s.billing?.deviceWelcomeComplete ?? false)
  // Device flag survives Sign out even if mood briefly resets during logout cleanup.
  if (!moodComplete && !deviceComplete) {
    return <OnboardingFlow />
  }
  return <MainNavigator />
}
