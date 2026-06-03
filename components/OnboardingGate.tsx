import React from 'react'
import { useAppSelector } from '../hooks/useAppSelector'
import OnboardingFlow from '../screens/Onboarding'
import MainNavigator from '../navigation/MainNavigator'

/**
 * Short onboarding until mood.onboardingComplete is saved (PersistGate loads state first).
 */
export function OnboardingGate() {
  const complete = useAppSelector((s) => s.mood?.onboardingComplete ?? false)

  if (!complete) {
    return <OnboardingFlow />
  }

  return <MainNavigator />
}
