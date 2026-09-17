/**
 * OnboardingFlow — 3-step enterprise-quality app onboarding.
 *
 *   splash  →  goal  →  phone (inline OTP)  →  studio
 *
 * Design principles:
 *  - One idea per screen. No sales decks during onboarding.
 *  - Every step is optional except the first CTA.
 *  - Name is never asked. Mobile is captured on last step, verified inline.
 *  - "Sign in" is a text link — not a competing primary action.
 *  - Once verified the user enters the studio. No install gate during onboarding.
 */

import React, { useRef, useState } from 'react'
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
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import {
  markDeviceWelcomeComplete,
  markPhoneOtpSkipped,
  setMemberSessionActive,
  setVerifiedIdentity,
  setUsername,
} from '../../redux/billingSlice'
import { completeOnboarding, setOnboardingGoal } from '../../redux/moodSlice'
import { setWellnessPrefs } from '../../redux/wellnessCoachSlice'
import type { AvailableMinutes } from '../../redux/wellnessCoachSlice'
import { isValidIndianMobile, normalizeIndianMobile } from '../../services/billing/indianPhone'
import { captureOnboardingLead } from '../../services/billing/captureOnboardingLead'
import { getOrCreateInstallId } from '../../services/billing/installId'
import { queueOpenMemberSignIn } from '../../services/billing/queueOpenMemberSignIn'
import { getSupabase } from '../../services/billing/supabase'
import { loginMemberWithOtp, verifyMemberOtpToken } from '../../services/billing/memberAuth'
import { ensureKitAuthSession } from '../../services/billing/runBillingSync'
import { clearPhoneOtpSession, phoneOtpSessionMatches } from '../../services/auth/phoneOtpSession'
import { PraaniLogo } from '../../components/brand/PraaniLogo'
import { Icon } from '../../components/ui/Icon'
import { Button } from '../../components/ui/Button'
import { MobileOtpPanel } from '../../components/auth/MobileOtpPanel'

type Step = 'splash' | 'goal' | 'phone'

// ─── Goal options (kept identical for Redux compatibility) ────────────────────

type GoalOption = {
  id: 'stress' | 'focus' | 'sleep' | 'anxiety' | 'general'
  label: string
  icon: 'body-outline' | 'moon-outline' | 'bulb-outline' | 'heart-outline' | 'leaf-outline'
}

const GOAL_OPTIONS: GoalOption[] = [
  { id: 'stress', label: 'Less stress', icon: 'body-outline' },
  { id: 'sleep', label: 'Better sleep', icon: 'moon-outline' },
  { id: 'focus', label: 'Sharper focus', icon: 'bulb-outline' },
  { id: 'anxiety', label: 'More calm', icon: 'heart-outline' },
  { id: 'general', label: 'Move more', icon: 'leaf-outline' },
]

// ─── Default wellness prefs ───────────────────────────────────────────────────

const DEFAULT_MINUTES: AvailableMinutes = 5

export default function OnboardingFlow() {
  const dispatch = useAppDispatch()
  const otpVerifiedPhone = useAppSelector((s) => s.billing?.phoneOtpVerifiedPhone ?? null)

  const [step, setStep] = useState<Step>('splash')
  const [selectedGoal, setSelectedGoal] = useState<GoalOption['id'] | null>(null)
  const [mobile, setMobile] = useState('')
  const [mobileError, setMobileError] = useState<string | null>(null)
  const [showOtp, setShowOtp] = useState(false)

  /** Ref so OTP callback can reference the verified phone without stale state. */
  const verifiedPhoneRef = useRef<string | null>(null)

  // ─── Enter studio ────────────────────────────────────────────────────────

  const enterStudio = (verifiedOverride?: string | null) => {
    const verified = verifiedOverride ?? verifiedPhoneRef.current ?? otpVerifiedPhone ?? null
    const verifiedDigits = verified ? normalizeIndianMobile(verified) : ''

    if (isValidIndianMobile(verifiedDigits)) {
      void captureOnboardingLead({ mobile: verifiedDigits, phoneVerified: true })
    }

    dispatch(completeOnboarding())
    dispatch(markDeviceWelcomeComplete())
  }

  // ─── Goal step ───────────────────────────────────────────────────────────

  const confirmGoal = () => {
    if (selectedGoal) {
      dispatch(setOnboardingGoal(selectedGoal))
    }
    // Set default wellness prefs (adapts after usage; user never asked about time)
    dispatch(setWellnessPrefs({ availableMinutes: DEFAULT_MINUTES, preferredSlot: 'workday' }))
    setStep('phone')
  }

  // ─── Phone step ──────────────────────────────────────────────────────────

  const onPhoneContinue = () => {
    const typed = mobile.trim()
    if (!typed) {
      // blank → skip mobile entirely
      enterStudio(null)
      return
    }
    if (!isValidIndianMobile(typed)) {
      setMobileError('Enter a valid 10-digit mobile number.')
      return
    }
    setMobileError(null)
    const digits = normalizeIndianMobile(typed)

    // Already verified this session — skip a second OTP
    if (phoneOtpSessionMatches(digits)) {
      verifiedPhoneRef.current = digits
      dispatch(setVerifiedIdentity({ phone: digits }))
      enterStudio(digits)
      return
    }

    dispatch(setUsername(digits)) // optimistic — locked in once OTP verified
    setShowOtp(true)
  }

  const onOtpVerified = async (payload: { phone: string; accessToken: string }) => {
    const phone = normalizeIndianMobile(payload.phone)
    verifiedPhoneRef.current = phone
    const supabase = getSupabase()
    if (!supabase) {
      throw new Error('Membership is temporarily unavailable.')
    }

    await ensureKitAuthSession()

    // Try to create a real member session (login first as the most common case)
    let fullName: string | null = null
    try {
      const result = await loginMemberWithOtp(supabase, {
        phone,
        accessToken: payload.accessToken,
      })
      fullName = result?.fullName ?? null
    } catch {
      // Member might not exist yet — just verify identity locally via verifyMemberOtpToken
      const installId = await getOrCreateInstallId()
      try {
        await verifyMemberOtpToken(supabase, {
          phone,
          accessToken: payload.accessToken,
          installId,
        })
      } catch {
        // ignore — OTP still valid locally
      }
    }

    clearPhoneOtpSession()
    dispatch(setMemberSessionActive({ phone, name: fullName }))
    void captureOnboardingLead({ mobile: phone, phoneVerified: true })
    enterStudio(phone)
  }

  const onOtpSkip = () => {
    verifiedPhoneRef.current = null
    dispatch(markPhoneOtpSkipped())
    enterStudio(null)
  }

  // ─── Sign in (member who skipped earlier) ────────────────────────────────

  const onSignIn = () => {
    queueOpenMemberSignIn(dispatch)
    dispatch(completeOnboarding())
    dispatch(markDeviceWelcomeComplete())
  }

  // ─── Render ──────────────────────────────────────────────────────────────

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
            {/* ── Screen 1: Splash ── */}
            {step === 'splash' ? (
              <View style={styles.step}>
                <PraaniLogo size={80} style={styles.logo} />
                <Text style={styles.eyebrow}>PRAANI WELLNESS</Text>
                <Text style={styles.title}>Move. Breathe.{'\n'}Find calm.</Text>
                <Text style={styles.sub}>
                  Yoga, breathwork, meditation, and sound — your daily studio.
                </Text>
                <View style={styles.ctaStack}>
                  <Button label="Get started" onPress={() => setStep('goal')} fullWidth />
                  <Pressable
                    onPress={onSignIn}
                    accessibilityRole="button"
                    style={styles.signInLink}
                  >
                    <Text style={styles.signInText}>Already a member? Sign in</Text>
                  </Pressable>
                </View>
              </View>
            ) : step === 'goal' ? (
              /* ── Screen 2: One goal ── */
              <View style={styles.step}>
                <Text style={styles.eyebrow}>QUICK QUESTION</Text>
                <Text style={styles.title}>What brings you here?</Text>
                <Text style={styles.sub}>One tap — shapes your daily practice.</Text>
                <View style={styles.pillGrid}>
                  {GOAL_OPTIONS.map((g) => (
                    <Pressable
                      key={g.id}
                      style={({ pressed }) => [
                        styles.pill,
                        selectedGoal === g.id && styles.pillSelected,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => setSelectedGoal(g.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selectedGoal === g.id }}
                      accessibilityLabel={g.label}
                    >
                      <Icon
                        name={g.icon}
                        size={16}
                        color={selectedGoal === g.id ? '#FFFFFF' : PraaniTheme.primary}
                      />
                      <Text
                        style={[styles.pillText, selectedGoal === g.id && styles.pillTextSelected]}
                      >
                        {g.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <View style={styles.ctaStack}>
                  <Button label="Continue" onPress={confirmGoal} fullWidth />
                  <Pressable
                    onPress={() => setStep('phone')}
                    style={styles.skipLink}
                    accessibilityRole="button"
                    accessibilityLabel="Skip"
                  >
                    <Text style={styles.skipText}>Skip</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              /* ── Screen 3: Phone + inline OTP ── */
              <View style={styles.step}>
                {!showOtp ? (
                  <>
                    <PraaniLogo size={56} style={styles.logoSmall} />
                    <Text style={styles.eyebrow}>ONE-TAP SIGN-IN</Text>
                    <Text style={styles.title}>Save your progress</Text>
                    <Text style={styles.sub}>
                      Add your mobile to sign in from any device.{'\n'}Completely optional.
                    </Text>
                    <View style={styles.phoneBlock}>
                      <View style={styles.phoneRow}>
                        <View style={styles.prefix}>
                          <Text style={styles.prefixText}>+91</Text>
                        </View>
                        <TextInput
                          style={styles.phoneInput}
                          value={mobile}
                          onChangeText={(t) => {
                            setMobile(t.replace(/\D/g, '').slice(0, 10))
                            setMobileError(null)
                          }}
                          placeholder="10-digit number"
                          placeholderTextColor={PraaniTheme.muted}
                          keyboardType="number-pad"
                          maxLength={10}
                          editable={!otpVerifiedPhone}
                        />
                      </View>
                      {otpVerifiedPhone ? (
                        <Text style={styles.verifiedHint}>✓ Verified on this device</Text>
                      ) : null}
                      {mobileError ? <Text style={styles.errorText}>{mobileError}</Text> : null}
                    </View>
                    <View style={styles.ctaStack}>
                      <Button
                        label={mobile.length === 10 ? 'Verify with OTP' : 'Enter studio'}
                        onPress={onPhoneContinue}
                        fullWidth
                      />
                      <Pressable
                        onPress={() => enterStudio(null)}
                        style={styles.skipLink}
                        accessibilityRole="button"
                        accessibilityLabel="Skip for now"
                      >
                        <Text style={styles.skipText}>Skip for now</Text>
                      </Pressable>
                    </View>
                  </>
                ) : (
                  <>
                    <PraaniLogo size={56} style={styles.logoSmall} />
                    <Text style={styles.eyebrow}>VERIFY</Text>
                    <Text style={styles.title}>Enter the OTP</Text>
                    <MobileOtpPanel
                      initialPhone={mobile}
                      allowEditPhone={false}
                      allowSkip
                      autoSend
                      onVerified={(payload) => {
                        void onOtpVerified(payload)
                      }}
                      onSkip={onOtpSkip}
                      onPhoneChange={(p) => {
                        setMobile(p)
                        setMobileError(null)
                        verifiedPhoneRef.current = null
                      }}
                      onChangeNumber={() => {
                        setShowOtp(false)
                        setMobileError(null)
                      }}
                    />
                  </>
                )}
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  flex: { flex: 1 },
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingBottom: 48,
    minHeight: '100%',
  },
  step: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingVertical: 12,
  },
  logo: { marginBottom: 28 },
  logoSmall: { marginBottom: 20 },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.8,
    color: PraaniTheme.primary,
    marginBottom: 14,
    textAlign: 'center',
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 32,
    lineHeight: 38,
    color: PraaniTheme.ink,
    letterSpacing: -0.8,
    marginBottom: 12,
    textAlign: 'center',
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.sub,
    lineHeight: 22,
    marginBottom: 36,
    textAlign: 'center',
    maxWidth: 320,
  },
  ctaStack: {
    width: '100%',
    gap: 12,
    marginTop: 8,
  },
  signInLink: { alignItems: 'center', paddingVertical: 6 },
  signInText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  skipLink: { alignItems: 'center', paddingVertical: 6 },
  skipText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.muted,
  },
  // ── Goal pills ──
  pillGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    marginBottom: 32,
    width: '100%',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
  },
  pillSelected: {
    backgroundColor: PraaniTheme.primary,
    borderColor: PraaniTheme.primary,
  },
  pillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
  pillTextSelected: {
    color: '#FFFFFF',
  },
  pressed: { opacity: 0.7 },
  // ── Phone block ──
  phoneBlock: { width: '100%', gap: 8, marginBottom: 8 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  prefix: {
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prefixText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.primary,
  },
  phoneInput: {
    flex: 1,
    fontFamily: HomeFonts.regular,
    fontSize: 18,
    color: PraaniTheme.ink,
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  verifiedHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: PraaniTheme.primary,
    marginTop: 2,
  },
  errorText: {
    fontFamily: HomeFonts.regular,
    fontSize: 12,
    color: PraaniTheme.danger,
    marginTop: 2,
  },
})
