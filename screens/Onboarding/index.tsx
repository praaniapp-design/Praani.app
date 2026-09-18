/**
 * OnboardingFlow — splash → goal → profile → install, or splash → member sign-in → install.
 *
 * "Already a member? Sign in" stays inside onboarding until OTP succeeds —
 * never completes onboarding first (that raced Home and skipped OTP).
 */

import React, { useCallback, useRef, useState } from 'react'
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
import { ProductCopy } from '../../constants/ProductCopy'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import {
  markDeviceWelcomeComplete,
  markPhoneOtpSkipped,
  setDisplayName,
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
import { getSupabase } from '../../services/billing/supabase'
import { loginMemberWithOtp, verifyMemberOtpToken } from '../../services/billing/memberAuth'
import { ensureKitAuthSession } from '../../services/billing/runBillingSync'
import { clearPhoneOtpSession, phoneOtpSessionMatches } from '../../services/auth/phoneOtpSession'
import { PraaniLogo } from '../../components/brand/PraaniLogo'
import { Icon } from '../../components/ui/Icon'
import { Button } from '../../components/ui/Button'
import { MobileOtpPanel } from '../../components/auth/MobileOtpPanel'
import { OnboardingInstallStep } from '../../components/onboarding/OnboardingInstallStep'
import { reportError } from '../../services/monitoring/reportError'
import { toUserFacingError } from '../../utils/userFacingError'

type Step = 'splash' | 'goal' | 'phone' | 'signIn' | 'install'

const OB = ProductCopy.onboarding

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

const DEFAULT_MINUTES: AvailableMinutes = 5

export default function OnboardingFlow() {
  const dispatch = useAppDispatch()
  const otpVerifiedPhone = useAppSelector((s) => s.billing?.phoneOtpVerifiedPhone ?? null)
  const existingDisplayName = useAppSelector((s) => s.billing?.displayName ?? null)

  const [step, setStep] = useState<Step>('splash')
  const [selectedGoal, setSelectedGoal] = useState<GoalOption['id'] | null>(null)
  const [name, setName] = useState(existingDisplayName?.trim() ?? '')
  const [mobile, setMobile] = useState('')
  const [mobileError, setMobileError] = useState<string | null>(null)
  const [showOtp, setShowOtp] = useState(false)

  /** Refs so async OTP callback sees latest values. */
  const verifiedPhoneRef = useRef<string | null>(null)
  const nameRef = useRef(name)
  nameRef.current = name

  const persistLocalIdentity = (opts?: { phone?: string | null; verified?: boolean }) => {
    const trimmedName = nameRef.current.trim()
    if (trimmedName.length >= 2) {
      dispatch(setDisplayName(trimmedName))
    }
    const phone = opts?.phone ? normalizeIndianMobile(opts.phone) : ''
    if (isValidIndianMobile(phone)) {
      if (opts?.verified) {
        dispatch(setVerifiedIdentity({ phone, name: trimmedName || null }))
      } else {
        dispatch(setUsername(phone))
      }
    }
  }

  const saveLead = (opts?: { phone?: string | null; phoneVerified?: boolean }) => {
    const trimmedName = nameRef.current.trim()
    const phone = opts?.phone ? normalizeIndianMobile(opts.phone) : normalizeIndianMobile(mobile)
    void captureOnboardingLead({
      fullName: trimmedName.length >= 2 ? trimmedName : null,
      mobile: isValidIndianMobile(phone) ? phone : null,
      phoneVerified: Boolean(opts?.phoneVerified),
    })
  }

  const finishOnboarding = useCallback(() => {
    dispatch(completeOnboarding())
    dispatch(markDeviceWelcomeComplete())
  }, [dispatch])

  // Persist identity, then Add to Home Screen — do not complete onboarding yet
  // or OnboardingGate unmounts this flow before the install step can show.
  const enterStudio = (opts?: {
    verifiedPhone?: string | null
    phoneVerified?: boolean
    skipLead?: boolean
  }) => {
    const verified = opts?.verifiedPhone ?? verifiedPhoneRef.current ?? otpVerifiedPhone ?? null
    const verifiedDigits = verified ? normalizeIndianMobile(verified) : ''
    const phoneVerified =
      opts?.phoneVerified ?? (isValidIndianMobile(verifiedDigits) && Boolean(verified))

    persistLocalIdentity({
      phone: isValidIndianMobile(verifiedDigits) ? verifiedDigits : mobile,
      verified: phoneVerified && isValidIndianMobile(verifiedDigits),
    })

    if (!opts?.skipLead) {
      saveLead({
        phone: isValidIndianMobile(verifiedDigits) ? verifiedDigits : mobile,
        phoneVerified: phoneVerified && isValidIndianMobile(verifiedDigits),
      })
    }

    setStep('install')
  }

  // ─── Goal step ───────────────────────────────────────────────────────────

  const confirmGoal = () => {
    if (selectedGoal) {
      dispatch(setOnboardingGoal(selectedGoal))
    }
    dispatch(setWellnessPrefs({ availableMinutes: DEFAULT_MINUTES, preferredSlot: 'workday' }))
    setStep('phone')
  }

  // ─── Phone / profile step ────────────────────────────────────────────────

  const onPhoneContinue = () => {
    const typedName = name.trim()
    if (typedName.length >= 2) {
      dispatch(setDisplayName(typedName))
    }

    const typed = mobile.trim()
    if (!typed) {
      // Name-only or blank — enter studio; still capture soft lead if name present
      enterStudio({ verifiedPhone: null, phoneVerified: false })
      return
    }
    if (!isValidIndianMobile(typed)) {
      setMobileError(OB.mobileInvalid)
      return
    }
    setMobileError(null)
    const digits = normalizeIndianMobile(typed)

    // Already verified this session — skip a second OTP
    if (phoneOtpSessionMatches(digits) || otpVerifiedPhone === digits) {
      verifiedPhoneRef.current = digits
      dispatch(setVerifiedIdentity({ phone: digits, name: typedName || null }))
      enterStudio({ verifiedPhone: digits, phoneVerified: true })
      return
    }

    dispatch(setUsername(digits))
    // Soft lead before OTP — sales can follow up even if they abandon verify
    saveLead({ phone: digits, phoneVerified: false })
    setShowOtp(true)
  }

  const onOtpVerified = async (payload: { phone: string; accessToken: string }) => {
    const phone = normalizeIndianMobile(payload.phone)
    verifiedPhoneRef.current = phone
    const localName = nameRef.current.trim()
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error('Membership is temporarily unavailable.')
      }

      await ensureKitAuthSession()

      let fullName: string | null = localName.length >= 2 ? localName : null
      try {
        const result = await loginMemberWithOtp(supabase, {
          phone,
          accessToken: payload.accessToken,
        })
        // Prefer typed onboarding name; fall back to existing member profile
        fullName = localName.length >= 2 ? localName : result?.fullName ?? null
      } catch {
        const installId = await getOrCreateInstallId()
        try {
          await verifyMemberOtpToken(supabase, {
            phone,
            accessToken: payload.accessToken,
            installId,
          })
        } catch {
          // Attestation optional — local OTP success still counts for device identity
        }
      }

      clearPhoneOtpSession()
      dispatch(setMemberSessionActive({ phone, name: fullName }))
      void captureOnboardingLead({
        fullName,
        mobile: phone,
        phoneVerified: true,
      })
      enterStudio({ verifiedPhone: phone, phoneVerified: true, skipLead: true })
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Verification failed. Please try again.'
      setMobileError(msg)
      setShowOtp(false)
      void reportError({
        errorType: 'otp',
        message: msg,
        context: { screen: 'Onboarding', step: 'onOtpVerified', phone },
      })
    }
  }

  const onOtpSkip = () => {
    verifiedPhoneRef.current = null
    dispatch(markPhoneOtpSkipped())
    // Keep mobile as soft lead (unverified) + name
    enterStudio({ verifiedPhone: null, phoneVerified: false })
  }

  const onSignIn = () => {
    // Stay in onboarding until OTP succeeds — do not flip OnboardingGate yet.
    setMobileError(null)
    setStep('signIn')
  }

  const onMemberSignInVerified = async (payload: { phone: string; accessToken: string }) => {
    const phone = normalizeIndianMobile(payload.phone)
    verifiedPhoneRef.current = phone
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error('Membership is temporarily unavailable.')
      }
      await ensureKitAuthSession()
      const installId = await getOrCreateInstallId()
      const profile = await loginMemberWithOtp(supabase, {
        phone,
        accessToken: payload.accessToken,
        installId,
      })
      clearPhoneOtpSession()
      dispatch(
        setMemberSessionActive({
          phone,
          name: profile?.fullName || nameRef.current.trim() || null,
        })
      )
      void captureOnboardingLead({
        fullName: profile?.fullName || nameRef.current.trim() || null,
        mobile: phone,
        phoneVerified: true,
      })
      enterStudio({ verifiedPhone: phone, phoneVerified: true, skipLead: true })
    } catch (e) {
      const msg = toUserFacingError(e, 'Could not sign in. Check the number and try again.')
      setMobileError(msg)
      void reportError({
        errorType: 'auth',
        message: msg,
        context: { screen: 'Onboarding', step: 'memberSignIn', phone },
      })
    }
  }

  const primaryCtaLabel = mobile.length === 10 ? OB.verifyCta : OB.enterStudioCta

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
            ) : step === 'install' ? (
              <OnboardingInstallStep onDone={finishOnboarding} />
            ) : step === 'signIn' ? (
              <View style={styles.step}>
                <PraaniLogo size={56} style={styles.logoSmall} />
                <Text style={styles.eyebrow}>{OB.signInEyebrow}</Text>
                <Text style={styles.title}>{OB.signInTitle}</Text>
                <Text style={styles.sub}>{OB.signInSub}</Text>
                {mobileError ? <Text style={styles.errorText}>{mobileError}</Text> : null}
                <View style={styles.phoneBlock}>
                  <MobileOtpPanel
                    allowEditPhone
                    allowSkip={false}
                    requireExistingMember
                    autoSend={false}
                    title=""
                    subtitle=""
                    onVerified={(payload) => {
                      void onMemberSignInVerified(payload)
                    }}
                    onNotRegistered={() => {
                      setMobileError(OB.signInNotRegistered)
                    }}
                    onPhoneChange={(p) => {
                      setMobile(p)
                      setMobileError(null)
                    }}
                  />
                </View>
                <Pressable
                  onPress={() => {
                    setMobileError(null)
                    setStep('splash')
                  }}
                  style={styles.skipLink}
                  accessibilityRole="button"
                  accessibilityLabel="Back"
                >
                  <Text style={styles.skipText}>{OB.signInBack}</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.step}>
                {!showOtp ? (
                  <>
                    <PraaniLogo size={56} style={styles.logoSmall} />
                    <Text style={styles.eyebrow}>{OB.profileEyebrow}</Text>
                    <Text style={styles.title}>{OB.profileTitle}</Text>
                    <Text style={styles.sub}>{OB.profileSub}</Text>

                    <View style={styles.phoneBlock}>
                      <TextInput
                        style={styles.nameInput}
                        value={name}
                        onChangeText={(t) => setName(t.slice(0, 60))}
                        placeholder={OB.namePlaceholder}
                        placeholderTextColor={PraaniTheme.muted}
                        autoCapitalize="words"
                        autoCorrect={false}
                        returnKeyType="next"
                      />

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
                          placeholder={OB.mobilePlaceholder}
                          placeholderTextColor={PraaniTheme.muted}
                          keyboardType="number-pad"
                          maxLength={10}
                          editable={!otpVerifiedPhone}
                        />
                      </View>
                      {otpVerifiedPhone ? (
                        <Text style={styles.verifiedHint}>{OB.verifiedHint}</Text>
                      ) : null}
                      {mobileError ? <Text style={styles.errorText}>{mobileError}</Text> : null}
                    </View>

                    <View style={styles.ctaStack}>
                      <Button label={primaryCtaLabel} onPress={onPhoneContinue} fullWidth />
                      <Pressable
                        onPress={() => enterStudio({ verifiedPhone: null, phoneVerified: false })}
                        style={styles.skipLink}
                        accessibilityRole="button"
                        accessibilityLabel={OB.skip}
                      >
                        <Text style={styles.skipText}>{OB.skip}</Text>
                      </Pressable>
                    </View>
                  </>
                ) : (
                  <>
                    <PraaniLogo size={56} style={styles.logoSmall} />
                    <Text style={styles.title}>Confirm mobile</Text>
                    <MobileOtpPanel
                      initialPhone={mobile}
                      allowEditPhone={false}
                      allowSkip
                      autoSend
                      title=""
                      subtitle=""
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
  phoneBlock: { width: '100%', gap: 10, marginBottom: 8 },
  nameInput: {
    width: '100%',
    fontFamily: HomeFonts.regular,
    fontSize: 18,
    color: PraaniTheme.ink,
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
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
