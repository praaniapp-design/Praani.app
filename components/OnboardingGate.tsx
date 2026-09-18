import React from 'react'
import { useAppSelector } from '../hooks/useAppSelector'
import OnboardingFlow from '../screens/Onboarding'
import MainNavigator from '../navigation/MainNavigator'

/**
 * First launch / sign-out gate.
 * Guests can skip name/mobile and still enter the studio.
 * Sign out resets onboarding + device welcome flags → shows OnboardingFlow again.
 */
export function OnboardingGate() {
  const moodComplete = useAppSelector((s) => s.mood?.onboardingComplete ?? false)
  const deviceComplete = useAppSelector((s) => s.billing?.deviceWelcomeComplete ?? false)

  const showMain = moodComplete || deviceComplete

  if (!showMain) {
    return <OnboardingFlow />
  }
  return <MainNavigator />
}
