/**
 * OnboardingFlow — uninstalled phones see Install Praani first, then name + mobile.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react'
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
import { EyebrowType, HomeFonts, ScreenTitle } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import {
  markDeviceWelcomeComplete,
  markPhoneOtpSkipped,
  setDisplayName,
  setMemberSessionActive,
  setUsername,
} from '../../redux/billingSlice'
import { completeOnboarding, setOnboardingGoal } from '../../redux/moodSlice'
import { setWellnessPrefs } from '../../redux/wellnessCoachSlice'
import type { AvailableMinutes } from '../../redux/wellnessCoachSlice'
import { isValidIndianMobile, normalizeIndianMobile } from '../../services/billing/indianPhone'
import { selectPhoneTrust } from '../../services/billing/phoneTrust'
import { captureOnboardingLead } from '../../services/billing/captureOnboardingLead'
import { getOrCreateInstallId } from '../../services/billing/installId'
import { getSupabase } from '../../services/billing/supabase'
import { loginMemberWithOtp, verifyMemberOtpToken } from '../../services/billing/memberAuth'
import { ensureKitAuthSession } from '../../services/billing/runBillingSync'
import { clearPhoneOtpSession, phoneOtpSessionMatches } from '../../services/auth/phoneOtpSession'
import { PraaniLogo } from '../../components/brand/PraaniLogo'
import { Button } from '../../components/ui/Button'
import { MobileOtpPanel } from '../../components/auth/MobileOtpPanel'
import { OnboardingInstallStep } from '../../components/onboarding/OnboardingInstallStep'
import { reportError } from '../../services/monitoring/reportError'
import { toUserFacingError } from '../../utils/userFacingError'
import { pendingEntryKind, peekPendingEntryPath } from '../../utils/pendingEntryPath'

type Step = 'welcome' | 'install' | 'signIn' | 'otp'

const OB = ProductCopy.onboarding
const DEFAULT_MINUTES: AvailableMinutes = 5

function welcomePrimaryLabel(
  entryKind: 'membership' | 'join' | null,
  mobileLength: number
): string {
  if (entryKind === 'membership') {
    return ProductCopy.paywall.homeStripCta
  }
  if (entryKind === 'join') {
    return ProductCopy.install.installPraani
  }
  if (mobileLength === 10) {
    return OB.verifyCta
  }
  return 'Start'
}

export default function OnboardingFlow() {
  const dispatch = useAppDispatch()
  const phoneTrust = useAppSelector(selectPhoneTrust)
  const existingDisplayName = useAppSelector((s) => s.billing?.displayName ?? null)

  const [step, setStep] = useState<Step>('welcome')
  const [entryKind] = useState(() => pendingEntryKind(peekPendingEntryPath()))
  const [name, setName] = useState(existingDisplayName?.trim() ?? '')
  const [mobile, setMobile] = useState(phoneTrust.verifiedPhone ?? '')
  const [mobileError, setMobileError] = useState<string | null>(null)
  const [silentBusy, setSilentBusy] = useState(false)

  const nameRef = useRef(name)
  nameRef.current = name

  const applyDefaultGoal = useCallback(() => {
    dispatch(setOnboardingGoal('general'))
    dispatch(setWellnessPrefs({ availableMinutes: DEFAULT_MINUTES, preferredSlot: 'workday' }))
  }, [dispatch])

  const finishOnboarding = useCallback(() => {
    applyDefaultGoal()
    dispatch(completeOnboarding())
    dispatch(markDeviceWelcomeComplete())
  }, [dispatch, applyDefaultGoal])

  const persistName = () => {
    const trimmedName = nameRef.current.trim()
    if (trimmedName.length >= 2) {
      dispatch(setDisplayName(trimmedName))
    }
    return trimmedName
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

  // Already trusted on this install → silent Home (member restore when possible).
  useEffect(() => {
    if (step === 'install') {
      return
    }
    if (!phoneTrust.isTrustedOnThisInstall || !phoneTrust.verifiedPhone) {
      return
    }
    let cancelled = false
    setSilentBusy(true)
    void (async () => {
      try {
        const supabase = getSupabase()
        if (supabase) {
          await ensureKitAuthSession()
          try {
            const profile = await loginMemberWithOtp(supabase, {
              phone: phoneTrust.verifiedPhone!,
              accessToken: '',
              installId: await getOrCreateInstallId(),
            })
            if (!cancelled) {
              dispatch(
                setMemberSessionActive({
                  phone: phoneTrust.verifiedPhone!,
                  name:
                    profile?.fullName || phoneTrust.displayName || nameRef.current.trim() || null,
                })
              )
            }
          } catch {
            // Still trusted locally — finish without SMS.
            if (!cancelled) {
              dispatch(
                setMemberSessionActive({
                  phone: phoneTrust.verifiedPhone!,
                  name: phoneTrust.displayName || nameRef.current.trim() || null,
                })
              )
            }
          }
        }
      } finally {
        if (!cancelled) {
          finishOnboarding()
          setSilentBusy(false)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [
    phoneTrust.isTrustedOnThisInstall,
    phoneTrust.verifiedPhone,
    phoneTrust.displayName,
    dispatch,
    finishOnboarding,
    step,
  ])

  const enterAsGuest = (opts?: { skipLead?: boolean }) => {
    persistName()
    if (!opts?.skipLead) {
      saveLead({ phone: mobile || null, phoneVerified: false })
    }
    finishOnboarding()
  }

  const onInstallDone = () => {
    setStep('welcome')
  }

  const onStart = () => {
    const typedName = persistName()
    const typed = mobile.trim()

    if (!typed) {
      enterAsGuest()
      return
    }
    if (!isValidIndianMobile(typed)) {
      setMobileError(OB.mobileInvalid)
      return
    }
    setMobileError(null)
    const digits = normalizeIndianMobile(typed)

    if (phoneTrust.isTrustedOnThisInstall && phoneTrust.verifiedPhone === digits) {
      dispatch(
        setMemberSessionActive({
          phone: digits,
          name: typedName.length >= 2 ? typedName : phoneTrust.displayName,
        })
      )
      saveLead({ phone: digits, phoneVerified: true })
      finishOnboarding()
      return
    }

    if (phoneOtpSessionMatches(digits)) {
      dispatch(
        setMemberSessionActive({
          phone: digits,
          name: typedName.length >= 2 ? typedName : null,
        })
      )
      saveLead({ phone: digits, phoneVerified: true })
      finishOnboarding()
      return
    }

    dispatch(setUsername(digits))
    saveLead({ phone: digits, phoneVerified: false })
    setStep('otp')
  }

  const onSkip = () => {
    if (mobile.trim() && !isValidIndianMobile(mobile)) {
      // Soft skip — don't block on invalid optional mobile
      dispatch(markPhoneOtpSkipped())
      enterAsGuest({ skipLead: false })
      return
    }
    if (!mobile.trim()) {
      dispatch(markPhoneOtpSkipped())
    }
    enterAsGuest()
  }

  const onOtpVerified = async (payload: { phone: string; accessToken: string }) => {
    const phone = normalizeIndianMobile(payload.phone)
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
          // Attestation optional — local OTP success still counts
        }
      }

      clearPhoneOtpSession()
      dispatch(setMemberSessionActive({ phone, name: fullName }))
      void captureOnboardingLead({
        fullName,
        mobile: phone,
        phoneVerified: true,
      })
      finishOnboarding()
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Verification failed. Please try again.'
      setMobileError(msg)
      setStep('welcome')
      void reportError({
        errorType: 'otp',
        message: msg,
        context: { screen: 'Onboarding', step: 'onOtpVerified', phone },
      })
    }
  }

  const onOtpSkip = () => {
    dispatch(markPhoneOtpSkipped())
    enterAsGuest()
  }

  const onSignIn = () => {
    setMobileError(null)
    if (phoneTrust.isTrustedOnThisInstall && phoneTrust.verifiedPhone) {
      void (async () => {
        try {
          const supabase = getSupabase()
          if (supabase) {
            await ensureKitAuthSession()
            const profile = await loginMemberWithOtp(supabase, {
              phone: phoneTrust.verifiedPhone!,
              accessToken: '',
              installId: await getOrCreateInstallId(),
            })
            dispatch(
              setMemberSessionActive({
                phone: phoneTrust.verifiedPhone!,
                name: profile?.fullName || phoneTrust.displayName,
              })
            )
          }
        } catch {
          /* stay trusted locally */
          dispatch(
            setMemberSessionActive({
              phone: phoneTrust.verifiedPhone!,
              name: phoneTrust.displayName,
            })
          )
        }
        finishOnboarding()
      })()
      return
    }
    setStep('signIn')
  }

  const onMemberSignInVerified = async (payload: { phone: string; accessToken: string }) => {
    const phone = normalizeIndianMobile(payload.phone)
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
      finishOnboarding()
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

  if (silentBusy || (phoneTrust.isTrustedOnThisInstall && step === 'welcome')) {
    return (
      <View style={styles.root}>
        <SafeAreaView style={styles.safe}>
          <View style={[styles.step, { justifyContent: 'center', minHeight: 320 }]}>
            <PraaniLogo size={64} style={styles.logo} />
            <Text style={styles.sub}>Opening your studio…</Text>
          </View>
        </SafeAreaView>
      </View>
    )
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
            {step === 'signIn' ? (
              <View style={styles.stepPlain}>
                <MobileOtpPanel
                  showBrand={false}
                  allowEditPhone
                  allowSkip={false}
                  requireExistingMember
                  autoSend={false}
                  title={OB.signInTitle}
                  subtitle={OB.signInSub}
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
                {mobileError ? <Text style={styles.errorText}>{mobileError}</Text> : null}
                <Pressable
                  onPress={() => {
                    setMobileError(null)
                    setStep('welcome')
                  }}
                  style={styles.skipLink}
                  accessibilityRole="button"
                  accessibilityLabel="Back"
                >
                  <Text style={styles.skipText}>{OB.signInBack}</Text>
                </Pressable>
              </View>
            ) : step === 'install' ? (
              <View style={styles.stepCard}>
                <OnboardingInstallStep onDone={onInstallDone} />
              </View>
            ) : step === 'otp' ? (
              <View style={styles.stepCard}>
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
                  }}
                  onChangeNumber={() => {
                    setStep('welcome')
                    setMobileError(null)
                  }}
                />
              </View>
            ) : (
              <View style={styles.stepCard}>
                <PraaniLogo size={56} style={styles.logo} />
                <Text style={styles.title}>Move. Breathe.{'\n'}Find calm.</Text>
                <Text style={styles.sub}>
                  Yoga, breathwork, meditation, and sound — your daily studio.
                </Text>

                <View style={styles.ctaStack}>
                  <Button
                    label={welcomePrimaryLabel(entryKind, mobile.length)}
                    onPress={entryKind ? onSkip : onStart}
                    fullWidth
                  />
                  {entryKind === 'membership' ? (
                    <Text style={styles.pendingNote}>{ProductCopy.profile.pitchBody}</Text>
                  ) : null}
                </View>

                <View style={styles.phoneBlock}>
                  <Text style={styles.fieldLabel}>{OB.nameLabel}</Text>
                  <TextInput
                    style={styles.nameInput}
                    value={name}
                    onChangeText={(t) => setName(t.slice(0, 60))}
                    placeholder={OB.namePlaceholder}
                    placeholderTextColor={PraaniTheme.muted}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="next"
                    accessibilityLabel={OB.nameLabel}
                  />

                  <Text style={styles.fieldLabel}>{OB.mobileLabel}</Text>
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
                      accessibilityLabel={OB.mobileLabel}
                    />
                  </View>
                  {phoneTrust.isTrustedOnThisInstall ? (
                    <Text style={styles.verifiedHint}>{OB.verifiedHint}</Text>
                  ) : null}
                  {mobileError ? <Text style={styles.errorText}>{mobileError}</Text> : null}
                </View>

                <View style={styles.ctaStack}>
                  <Pressable
                    onPress={onSkip}
                    style={styles.skipLink}
                    accessibilityRole="button"
                    accessibilityLabel={OB.skip}
                  >
                    <Text style={styles.skipText}>{OB.skip}</Text>
                  </Pressable>
                  <Pressable
                    onPress={onSignIn}
                    accessibilityRole="button"
                    style={styles.signInLink}
                  >
                    <Text style={styles.signInText}>Already a member? Sign in</Text>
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
    paddingHorizontal: 24,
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
  stepCard: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    ...PraaniTheme.shadowCard,
  },
  stepPlain: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingVertical: 8,
  },
  logo: { marginBottom: 16 },
  logoSmall: { marginBottom: 16 },
  eyebrow: {
    ...EyebrowType,
    color: PraaniTheme.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  title: {
    ...ScreenTitle,
    color: PraaniTheme.ink,
    marginBottom: 8,
    textAlign: 'center',
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    lineHeight: 20,
    marginBottom: 16,
    textAlign: 'center',
    maxWidth: 320,
  },
  ctaStack: {
    width: '100%',
    gap: 12,
    marginTop: 8,
  },
  signInLink: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 8,
  },
  signInText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  skipLink: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 8,
  },
  pendingNote: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.sub,
    textAlign: 'center',
  },
  skipText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.muted,
  },
  phoneBlock: { width: '100%', gap: 8, marginTop: 16 },
  fieldLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.sub,
    alignSelf: 'flex-start',
  },
  nameInput: {
    width: '100%',
    fontFamily: HomeFonts.regular,
    fontSize: 16,
    color: PraaniTheme.ink,
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  prefix: {
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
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
    fontSize: 16,
    color: PraaniTheme.ink,
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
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
