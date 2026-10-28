import React, { useEffect, useRef } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { useAppSelector } from '../hooks/useAppSelector'
import OnboardingFlow from '../screens/Onboarding'
import MainNavigator from '../navigation/MainNavigator'
import { touchLeadDaily } from '../services/billing/captureOnboardingLead'

/**
 * First launch / sign-out gate.
 * Guests can skip name/mobile and still enter the studio.
 * Smoothly transitions between OnboardingFlow and MainNavigator without flickering.
 */
export function OnboardingGate() {
  const moodComplete = useAppSelector((s) => s.mood?.onboardingComplete ?? false)
  const deviceComplete = useAppSelector((s) => s.billing?.deviceWelcomeComplete ?? false)

  const showMain = moodComplete || deviceComplete
  const phone = useAppSelector((s) => s.billing?.verifiedPhone ?? null)

  // Last active, once a day, for people with a verified mobile (keeps the follow-up list fresh).
  useEffect(() => {
    if (showMain && phone) touchLeadDaily(String(phone))
  }, [showMain, phone])
  const fadeAnim = useRef(new Animated.Value(1)).current
  const lastState = useRef(showMain)

  useEffect(() => {
    if (lastState.current !== showMain) {
      lastState.current = showMain
      fadeAnim.setValue(0.7)
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start()
    }
  }, [showMain, fadeAnim])

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        {!showMain ? <OnboardingFlow /> : <MainNavigator />}
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
