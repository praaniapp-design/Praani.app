import React, { useRef } from 'react'
import { useAppSelector } from '../hooks/useAppSelector'
import OnboardingFlow from '../screens/Onboarding'
import MainNavigator from '../navigation/MainNavigator'

/**
 * First launch gate.
 * Guests can skip name/mobile and still enter the studio.
 *
 * If the user tapped "Already a member? Sign in" in onboarding,
 * `pendingOpenSignIn` is set before the gate flips. MainNavigator +
 * MembershipNavBinder will open KitJoin signIn on first render.
 */
export function OnboardingGate() {
  const moodComplete = useAppSelector((s) => s.mood?.onboardingComplete ?? false)
  const deviceComplete = useAppSelector((s) => s.billing?.deviceWelcomeComplete ?? false)

  // Track whether we've ever shown the main app — once shown, never show onboarding again
  // even if Redux state transiently resets during hot reload.
  const shownMainRef = useRef(false)
  if (moodComplete || deviceComplete) {
    shownMainRef.current = true
  }

  const showMain = shownMainRef.current || moodComplete || deviceComplete

  if (!showMain) {
    return <OnboardingFlow />
  }
  return <MainNavigator />
}
