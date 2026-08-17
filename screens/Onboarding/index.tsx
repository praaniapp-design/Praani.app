import React, { useState } from 'react'
import {
  Image,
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
import AppTheme from '../../constants/AppTheme'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { setDisplayName, setUsername } from '../../redux/billingSlice'
import { completeOnboarding } from '../../redux/moodSlice'
import { isValidIndianMobile, normalizeIndianMobile } from '../../services/billing/indianPhone'
import { PraaniWordmark } from '../../components/brand/PraaniWordmark'

type Step = 'welcome' | 'details'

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
        colors={[HomeStudioTheme.forestDeep, HomeStudioTheme.canvas]}
        style={StyleSheet.absoluteFill}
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
                <Image
                  source={require('../../assets/images/icon.png')}
                  style={styles.logo}
                  accessibilityLabel="Praani"
                />
                <Text style={styles.eyebrow}>WELCOME</Text>
                <View style={styles.titleWrap}>
                  <PraaniWordmark fontSize={34} />
                </View>
                <Text style={styles.sub}>
                  Yoga, breath, and sound. Browse freely. Unlock membership when a session is for
                  you.
                </Text>
                <Pressable style={styles.cta} onPress={() => setStep('details')}>
                  <Text style={styles.ctaText}>Continue</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.step}>
                <Text style={styles.eyebrow}>OPTIONAL</Text>
                <Text style={styles.title}>Anything we should call you?</Text>
                <Text style={styles.sub}>
                  Name and number can wait. You can add them later when you join.
                </Text>
                <Text style={styles.label}>Name</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Your name"
                  placeholderTextColor="rgba(255,255,255,0.35)"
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
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    keyboardType="number-pad"
                    maxLength={10}
                  />
                </View>
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <Pressable style={styles.cta} onPress={onDetailsContinue}>
                  <Text style={styles.ctaText}>Enter the studio</Text>
                </Pressable>
                <Pressable onPress={enterStudio} style={styles.linkBtn}>
                  <Text style={styles.linkText}>Skip for now</Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 24 },
  scroll: { paddingBottom: 32, flexGrow: 1, justifyContent: 'center' },
  step: { paddingBottom: 12 },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 22,
    marginBottom: 20,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 2,
    color: HomeStudioTheme.leaf,
    marginBottom: 12,
  },
  titleWrap: {
    marginBottom: 10,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.dark.textSecondary,
    lineHeight: 22,
    marginBottom: 28,
  },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 8,
  },
  input: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    marginBottom: 16,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: '#fff',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  prefix: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    overflow: 'hidden',
  },
  phoneInput: { flex: 1, marginBottom: 0 },
  cta: {
    backgroundColor: HomeStudioTheme.leaf,
    paddingVertical: 18,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 16,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  linkBtn: { alignItems: 'center', paddingVertical: 16 },
  linkText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.55)',
  },
  error: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#F87171',
    marginBottom: 8,
  },
})
