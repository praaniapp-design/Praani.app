import React, { useState } from 'react'
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import AppTheme from '../../constants/AppTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { Icon } from '../../components/ui/Icon'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { setDisplayName } from '../../redux/billingSlice'
import { completeOnboarding } from '../../redux/moodSlice'
import { pushProfileFields } from '../../services/sync/userStateSync'

/** Short onboarding: welcome → name → Home tab. */
export default function OnboardingFlow() {
  const dispatch = useAppDispatch()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')

  const finish = (saveName: boolean) => {
    const trimmed = name.trim()
    if (saveName && trimmed) {
      dispatch(setDisplayName(trimmed))
    }
    dispatch(completeOnboarding())
    void pushProfileFields({
      ...(saveName && trimmed ? { displayName: trimmed } : {}),
    })
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#0F1020', '#0A0B14']} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.topRow}>
          {step > 0 ? (
            <TouchableOpacity
              onPress={() => setStep(step - 1)}
              style={styles.backBtn}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityRole="button"
              accessibilityLabel="Go back a step"
            >
              <Icon name="chevron-back" size={22} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          ) : (
            <View style={styles.backBtn} />
          )}
          <View style={styles.progressRow}>
            {[0, 1].map((i) => (
              <View key={i} style={[styles.progressDot, step >= i && styles.progressDotOn]} />
            ))}
          </View>
          <View style={styles.backBtn} />
        </View>

        {step === 0 && (
          <View style={styles.step}>
            <Text style={styles.eyebrow}>HEY LINDA</Text>
            <Text style={styles.title}>Your desk wellness studio</Text>
            <Text style={styles.sub}>
              Yoga, breathing, meditation, and sound — built around a workday. Most resets take
              under 2 minutes. Build your own daily sequence and start with one tap.
            </Text>
            <TouchableOpacity
              style={styles.cta}
              onPress={() => setStep(1)}
              accessibilityRole="button"
            >
              <Text style={styles.ctaText}>Get started</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 1 && (
          <View style={styles.step}>
            <Text style={styles.stepLabel}>What should we call you?</Text>
            <TextInput
              style={styles.nameInput}
              placeholder="First name (optional)"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={() => finish(true)}
              accessibilityLabel="Your first name, optional"
            />
            <Text style={styles.nameHint}>
              Stored on this device only. You can change it in Profile.
            </Text>
            <TouchableOpacity
              style={styles.cta}
              onPress={() => finish(true)}
              accessibilityRole="button"
            >
              <Text style={styles.ctaText}>Start practicing</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.skip}
              onPress={() => finish(false)}
              accessibilityRole="button"
            >
              <Text style={styles.skipText}>Skip for now</Text>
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 16,
    gap: 12,
  },
  backBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  progressDotOn: {
    backgroundColor: '#5CE1E6',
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
    backgroundColor: '#FFFFFF',
    paddingVertical: 18,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 8,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#0A0B14',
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
