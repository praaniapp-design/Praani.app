import React, { useState } from 'react'
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import AppTheme from '../../constants/AppTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { setDisplayName } from '../../redux/billingSlice'
import { completeOnboarding, logDailyCheckin, setOnboardingGoal } from '../../redux/moodSlice'
import type { OnboardingGoal } from '../../redux/moodSlice'
import { checkinFromOnboardingGoal } from '../../utils/onboardingCheckin'

const GOALS: { id: OnboardingGoal; label: string; sub: string }[] = [
  { id: 'stress', label: 'Reduce stress', sub: 'Quick resets between meetings' },
  { id: 'focus', label: 'Sharpen focus', sub: 'Before decisions & deep work' },
  { id: 'sleep', label: 'Sleep better', sub: 'Wind down after long days' },
  { id: 'anxiety', label: 'Ease anxiety', sub: '90-second nervous system resets' },
  { id: 'general', label: 'Daily wellness', sub: 'Build a steady desk practice' },
]

/** Short onboarding: welcome → one goal question → name → Home tab. */
export default function OnboardingFlow() {
  const dispatch = useAppDispatch()
  const [step, setStep] = useState(0)
  const [goal, setGoal] = useState<OnboardingGoal | null>(null)
  const [name, setName] = useState('')

  const goToHome = () => {
    if (!goal) return
    dispatch(setOnboardingGoal(goal))
    dispatch(logDailyCheckin(checkinFromOnboardingGoal(goal)))
    const trimmed = name.trim()
    if (trimmed) dispatch(setDisplayName(trimmed))
    dispatch(completeOnboarding())
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#121826', '#0A0E1A']} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.progressRow}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.progressDot, step >= i && styles.progressDotOn]} />
          ))}
        </View>

        {step === 0 && (
          <View style={styles.step}>
            <Text style={styles.eyebrow}>HEY LINDA</Text>
            <Text style={styles.title}>Your desk wellness studio</Text>
            <Text style={styles.sub}>
              Two quick questions, then your home screen shows exactly what to do next — usually
              under 2 minutes.
            </Text>
            <TouchableOpacity style={styles.cta} onPress={() => setStep(1)}>
              <Text style={styles.ctaText}>Continue</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 1 && (
          <View style={styles.step}>
            <Text style={styles.stepLabel}>What do you need most right now?</Text>
            {GOALS.map((g) => (
              <TouchableOpacity
                key={g.id}
                style={[styles.option, goal === g.id && styles.optionActive]}
                onPress={() => setGoal(g.id)}
              >
                <Text style={styles.optionTitle}>{g.label}</Text>
                <Text style={styles.optionSub}>{g.sub}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.cta, !goal && styles.ctaDisabled]}
              disabled={!goal}
              onPress={() => setStep(2)}
            >
              <Text style={styles.ctaText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 2 && (
          <View style={styles.step}>
            <Text style={styles.stepLabel}>What should we call you?</Text>
            <TextInput
              style={styles.nameInput}
              placeholder="First name (optional)"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              onSubmitEditing={goToHome}
            />
            <Text style={styles.nameHint}>
              Stored on this device only. You can change it in Profile.
            </Text>
            <TouchableOpacity style={styles.cta} onPress={goToHome}>
              <Text style={styles.ctaText}>Go to home</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.skip} onPress={goToHome} disabled={!goal}>
              <Text style={styles.skipText}>Skip name</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 24 },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 8,
    paddingBottom: 16,
  },
  progressDot: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  progressDotOn: {
    backgroundColor: AppTheme.dark.accentTeal,
  },
  step: { flex: 1, justifyContent: 'center', paddingBottom: 24 },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 2,
    color: AppTheme.dark.accentTeal,
    marginBottom: 12,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 34,
    color: '#fff',
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: AppTheme.dark.textSecondary,
    lineHeight: 24,
    marginBottom: 32,
  },
  stepLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 22,
    color: '#fff',
    marginBottom: 16,
  },
  option: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  optionActive: {
    borderColor: AppTheme.dark.accentTeal,
    backgroundColor: 'rgba(45, 212, 191, 0.12)',
  },
  optionTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: '#fff',
  },
  optionSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.dark.textMuted,
    marginTop: 2,
  },
  nameInput: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    marginBottom: 8,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: '#fff',
  },
  nameHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: AppTheme.dark.textMuted,
    marginBottom: 24,
  },
  cta: {
    backgroundColor: AppTheme.colors.brand.primary,
    paddingVertical: 18,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 8,
  },
  ctaDisabled: { opacity: 0.4 },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#fff',
  },
  skip: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 4,
  },
  skipText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: AppTheme.dark.textMuted,
  },
})
