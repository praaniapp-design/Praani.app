import React, { useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { HabitTheme } from '../../constants/HabitTheme'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { setDisplayName, setUsername } from '../../redux/billingSlice'
import { completeOnboarding } from '../../redux/moodSlice'
import { isValidIndianMobile, normalizeIndianMobile } from '../../services/billing/indianPhone'
import { PraaniLogo } from '../../components/brand/PraaniLogo'

type Step = 'welcome' | 'details'

const CTA_FILL = '#3E7564'

export default function OnboardingFlow() {
  const dispatch = useAppDispatch()
  const [step, setStep] = useState<Step>('welcome')
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [error, setError] = useState<string | null>(null)

  const enterStudio = () => {
    const trimmedName = name.trim()
    const digits = normalizeIndianMobile(mobile)
    dispatch(setDisplayName(trimmedName.length ? trimmedName : null))
    dispatch(setUsername(isValidIndianMobile(digits) ? digits : null))
    dispatch(completeOnboarding())
  }

  const onDetailsContinue = () => {
    const typed = mobile.trim()
    if (typed && !isValidIndianMobile(typed)) {
      setError('Use a 10-digit Indian mobile number, or leave it blank.')
      return
    }
    setError(null)
    enterStudio()
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[HabitTheme.bgElevated, PraaniTheme.canvas, PraaniTheme.canvas]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {step === 'welcome' ? (
              <View style={styles.step}>
                <PraaniLogo size={96} style={styles.logo} />
                <Text style={styles.eyebrow}>WELCOME</Text>
                <Text style={styles.sub}>
                  Yoga, breath, and sound. Browse freely. Unlock membership when a session is for
                  you.
                </Text>
                <Pressable
                  style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
                  onPress={() => setStep('details')}
                >
                  <Text style={styles.ctaText}>Continue</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.step}>
                <PraaniLogo size={72} style={styles.logoSmall} />
                <Text style={styles.eyebrow}>OPTIONAL</Text>
                <Text style={styles.title}>Anything we should call you?</Text>
                <Text style={styles.sub}>
                  Name and number can wait. You can add them later when you join.
                </Text>

                <View style={styles.form}>
                  <Text style={styles.label}>Name</Text>
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Your name"
                    placeholderTextColor={PraaniTheme.muted}
                    autoCapitalize="words"
                  />
                  <Text style={styles.label}>Mobile</Text>
                  <View style={styles.phoneRow}>
                    <Text style={styles.prefix}>+91</Text>
                    <TextInput
                      style={[styles.input, styles.phoneInput]}
                      value={mobile}
                      onChangeText={(t) => {
                        setMobile(t.replace(/\D/g, '').slice(0, 10))
                        setError(null)
                      }}
                      placeholder="10-digit number"
                      placeholderTextColor={PraaniTheme.muted}
                      keyboardType="number-pad"
                      maxLength={10}
                    />
                  </View>
                  {error ? <Text style={styles.error}>{error}</Text> : null}
                  <Pressable
                    style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
                    onPress={onDetailsContinue}
                  >
                    <Text style={styles.ctaText}>Enter the studio</Text>
                  </Pressable>
                  <Pressable onPress={enterStudio} style={styles.linkBtn}>
                    <Text style={styles.linkText}>Skip for now</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  flex: { flex: 1 },
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingBottom: 32,
    minHeight: '100%',
  },
  step: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingVertical: 12,
  },
  logo: {
    marginBottom: 24,
  },
  logoSmall: {
    marginBottom: 20,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: PraaniTheme.primary,
    marginBottom: 12,
    textAlign: 'center',
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    lineHeight: 34,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    marginBottom: 10,
    textAlign: 'center',
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 22,
    marginBottom: 28,
    textAlign: 'center',
    maxWidth: 340,
  },
  form: {
    width: '100%',
    alignSelf: 'stretch',
  },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.sub,
    marginBottom: 8,
  },
  input: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    marginBottom: 16,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: PraaniTheme.ink,
    backgroundColor: PraaniTheme.card,
  },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  prefix: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: PraaniTheme.ink,
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
  },
  phoneInput: { flex: 1, marginBottom: 0 },
  cta: {
    backgroundColor: CTA_FILL,
    paddingVertical: 18,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 8,
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
    ...PraaniTheme.shadowCard,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  pressed: { opacity: 0.9 },
  linkBtn: { alignItems: 'center', paddingVertical: 16 },
  linkText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  error: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#B91C1C',
    marginBottom: 8,
    textAlign: 'center',
  },
})
