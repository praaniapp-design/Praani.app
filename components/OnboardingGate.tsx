import React from 'react'
import { useAppSelector } from '../hooks/useAppSelector'
import OnboardingFlow from '../screens/Onboarding'
import MainNavigator from '../navigation/MainNavigator'

/** First launch only. Guests can skip name and mobile and still enter the studio. */
export function OnboardingGate() {
  const complete = useAppSelector((s) => s.mood?.onboardingComplete ?? false)
  if (!complete) {
    return <OnboardingFlow />
  }
  return <MainNavigator />
}
