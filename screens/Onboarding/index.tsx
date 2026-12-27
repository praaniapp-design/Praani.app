/**
 * OnboardingFlow — uninstalled phones see Install Praani first, then name + mobile.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Night } from '../../components/ds/tone'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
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
import { setMindOnboardPending } from '../../moment/state/resetStore'
import { setWellnessPrefs } from '../../redux/wellnessCoachSlice'
import type { AvailableMinutes } from '../../redux/wellnessCoachSlice'
import { isValidIndianMobile, normalizeIndianMobile } from '../../services/billing/indianPhone'
import { selectPhoneTrust } from '../../services/billing/phoneTrust'
import {
  captureOnboardingLead,
  FOLLOWUP_CONSENT_TEXT,
} from '../../services/billing/captureOnboardingLead'
import { getOrCreateInstallId } from '../../services/billing/installId'
import { getSupabase } from '../../services/billing/supabase'
import { loginMemberWithOtp, verifyOtpThenSignIn } from '../../services/billing/memberAuth'
import { ensureKitAuthSession } from '../../services/billing/runBillingSync'
import { clearPhoneOtpSession, phoneOtpSessionMatches } from '../../services/auth/phoneOtpSession'
import { PraaniLogo } from '../../components/brand/PraaniLogo'
import { MobileOtpPanel } from '../../components/auth/MobileOtpPanel'
import { phoneOtpEnabled } from '../../services/auth/phoneOtpFlags'
import { SignInScreen } from '../../components/auth/SignInScreen'
import {
  GoogleReturn,
  isEmailOrGoogleAuthUser,
  oauthCallbackPending,
} from '../../services/auth/googleIdentity'
import { OnboardingInstallStep } from '../../components/onboarding/OnboardingInstallStep'
import { PraaniBudsStep } from '../../components/onboarding/PraaniBudsStep'
import { MomentNowFlow } from '../../moment/next/components/MomentNowFlow'
import { PrivacyPromise } from '../../components/privacy/PrivacyPromise'
import { PrimaryButton } from '../../moment/components/PrimaryButton'

import {
  WelcomeAtmosphere,
  welcomeGatePalette,
} from '../../components/onboarding/WelcomeAtmosphere'
import { WelcomeStartGate } from '../../components/onboarding/WelcomeStartGate'
import { reportError } from '../../services/monitoring/reportError'
import { toUserFacingError } from '../../utils/userFacingError'
import { pendingEntryKind, peekPendingEntryPath } from '../../utils/pendingEntryPath'

type Step = 'welcome' | 'install' | 'signIn' | 'otp' | 'promise' | 'buds' | 'firstMinute'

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

/** QA hook (web): ?buds=1 shows the corporate earbuds step. */
function qaFlag(k: string): boolean {
  return (
    typeof window !== 'undefined' &&
    !!window.location &&
    new RegExp(`[?&]${k}=1`).test(window.location.search)
  )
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
  const [oauthResolving, setOauthResolving] = useState(() => oauthCallbackPending())
  const [consent, setConsent] = useState(false)
  const consentRef = useRef(false)
  consentRef.current = consent
  const triedRef = useRef(false)

  const nameRef = useRef(name)
  nameRef.current = name

  const applyDefaultGoal = useCallback(() => {
    dispatch(setOnboardingGoal('general'))
    dispatch(setWellnessPrefs({ availableMinutes: DEFAULT_MINUTES, preferredSlot: 'workday' }))
  }, [dispatch])

  const finishOnboarding = useCallback(() => {
    applyDefaultGoal()
    // They already picked a feeling in the first minute; don't ask again on Home.
    if (!triedRef.current) {
      void setMindOnboardPending(true)
    }
    dispatch(completeOnboarding())
    dispatch(markDeviceWelcomeComplete())
  }, [dispatch, applyDefaultGoal])

  // Interactive paths: privacy promise → (corporate) Praani buds → Home → first reset.
  const corporateRef = useRef(qaFlag('buds'))
  // The separate privacy step was removed (one tap of friction); the promise line is on the welcome
  // screen and the full version lives in the Trust centre.
  const handOff = useCallback(() => {
    if (corporateRef.current) {
      setStep('buds')
    } else {
      finishOnboarding()
    }
  }, [finishOnboarding])

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return
    }
    const host = window.location.hostname
    if (
      (host === 'localhost' || host === '127.0.0.1') &&
      new URLSearchParams(window.location.search).get('preview') === 'signin'
    ) {
      setStep('signIn')
    }
  }, [])

  useEffect(() => {
    const supabase = getSupabase()
    if (!supabase) {
      setOauthResolving(false)
      return undefined
    }
    let cancelled = false
    const timer = oauthResolving
      ? setTimeout(() => {
          if (!cancelled) {
            setOauthResolving(false)
          }
        }, 4000)
      : null
    void supabase.auth.getSession().then(({ data }) => {
      if (cancelled) {
        return
      }
      if (isEmailOrGoogleAuthUser(data.session?.user)) {
        handOff()
        return
      }
      if (!oauthCallbackPending()) {
        setOauthResolving(false)
      }
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (cancelled) {
        return
      }
      if (isEmailOrGoogleAuthUser(session?.user)) {
        handOff()
      }
    })
    return () => {
      cancelled = true
      if (timer) {
        clearTimeout(timer)
      }
      sub.subscription.unsubscribe()
    }
  }, [handOff, oauthResolving])
  /** What we know about how this person arrived; no extra questions asked. */
  const answers = () => ({
    entry: entryKind ?? 'direct',
    triedFirstMinute: triedRef.current,
    corporate: corporateRef.current,
  })
  const consentField = () => (consentRef.current ? true : undefined)
  const afterPromise = () => (corporateRef.current ? setStep('buds') : finishOnboarding())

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
      followupConsent: consentField(),
      answers: answers(),
    })
  }

  // Already trusted on this install → silent Home (member restore when possible).
  useEffect(() => {
    if (step === 'install' || step === 'promise' || step === 'buds') {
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
    handOff()
  }

  const onInstallDone = () => {
    setStep('welcome')
  }

  const onStart = () => {
    const typedName = persistName()
    const typed = phoneOtpEnabled ? mobile.trim() : ''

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
      handOff()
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
      handOff()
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
      // Server check of the one-time token first (binds this install), never the widget alone.
      const installId = await getOrCreateInstallId()
      const result = await verifyOtpThenSignIn(supabase, {
        phone,
        accessToken: payload.accessToken,
        installId,
      })
      if (!fullName) {
        fullName = result.profile?.fullName ?? null
      }

      clearPhoneOtpSession()
      dispatch(setMemberSessionActive({ phone, name: fullName }))
      void captureOnboardingLead({
        fullName,
        mobile: phone,
        phoneVerified: true,
        followupConsent: consentField(),
        answers: answers(),
        source: 'onboarding_otp',
      })
      handOff()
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

  /** "Skip for now": the person chose not to share, so nothing typed is sent. */
  const onSkipLink = () => {
    if (!mobile.trim() || !isValidIndianMobile(mobile)) {
      dispatch(markPhoneOtpSkipped())
    }
    persistName()
    handOff()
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
            if (profile?.memberType === 'corporate') {
              corporateRef.current = true
            }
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
        handOff()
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
      if (profile?.memberType === 'corporate') {
        corporateRef.current = true
      }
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
      handOff()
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
      <WelcomeAtmosphere>
        <SafeAreaView style={styles.safe}>
          <View style={[styles.step, { justifyContent: 'center', minHeight: 320 }]}>
            <PraaniLogo size={64} style={styles.logo} />
            <Text style={styles.subQuiet}>Opening your studio…</Text>
          </View>
        </SafeAreaView>
      </WelcomeAtmosphere>
    )
  }

  if (oauthResolving) {
    return (
      <WelcomeAtmosphere>
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <PraaniLogo size={56} />
            <ActivityIndicator color="#1B6B4D" />
            <Text style={{ color: '#4A5E55', fontFamily: HomeFonts.medium, fontSize: 15 }}>
              Signing you in…
            </Text>
          </View>
        </SafeAreaView>
      </WelcomeAtmosphere>
    )
  }

  if (step === 'signIn') {
    return (
      <SignInScreen
        returnPath={GoogleReturn.signIn}
        error={mobileError}
        onBack={() => {
          setMobileError(null)
          setStep('welcome')
        }}
        onGoogleSignedIn={() => handOff()}
        mobile={
          <MobileOtpPanel
            showBrand={false}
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
        }
      />
    )
  }

  const landing = step === 'welcome' && !entryKind
  const Backdrop =
    step === 'welcome' || step === 'install' || step === 'otp' ? DayBackdrop : NightBackdrop
  return (
    <Backdrop>
      <SafeAreaView style={styles.safe} edges={landing ? ['top'] : ['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={landing ? styles.landing : styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {step === 'firstMinute' ? (
              <View style={styles.stepPlain} testID="onboarding-first-minute">
                <MomentNowFlow
                  firstTime
                  // Simple welcome has no Skip: finishing or leaving the first minute enters the app
                  // (same as the old Skip: guest, onboarding complete).
                  onClose={onSkipLink}
                  onMore={onSkipLink}
                />
              </View>
            ) : step === 'promise' ? (
              <View style={styles.stepSoft} testID="onboarding-privacy">
                <PrivacyPromise ink={welcomeGatePalette.ink} muted={welcomeGatePalette.muted} />
                <PrimaryButton
                  label="Continue"
                  onPress={afterPromise}
                  palette={welcomeGatePalette}
                  style={{ marginTop: 26, alignSelf: 'stretch' }}
                  accessibilityLabel="Continue"
                />
              </View>
            ) : step === 'buds' ? (
              <View style={styles.stepSoft} testID="onboarding-buds">
                <PraaniBudsStep onDone={finishOnboarding} />
              </View>
            ) : step === 'install' ? (
              <View style={styles.stepSoft}>
                <OnboardingInstallStep onDone={onInstallDone} />
              </View>
            ) : step === 'otp' ? (
              <View style={styles.stepSoft}>
                <PraaniLogo size={56} style={styles.logoSmall} />
                <Text style={styles.otpTitle}>Confirm mobile</Text>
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
              <WelcomeStartGate
                name={name}
                mobile={mobile}
                mobileError={mobileError}
                verifiedHint={phoneTrust.isTrustedOnThisInstall}
                primaryLabel={welcomePrimaryLabel(entryKind, mobile.length)}
                pendingNote={entryKind === 'membership' ? ProductCopy.profile.pitchBody : null}
                onChangeName={setName}
                onChangeMobile={(t) => {
                  setMobile(t.replace(/\D/g, '').slice(0, 10))
                  setMobileError(null)
                }}
                onTryNow={
                  entryKind
                    ? undefined
                    : () => {
                        triedRef.current = true
                        setStep('firstMinute')
                      }
                }
                onStart={entryKind ? onSkip : onStart}
                onSkip={() => {
                  // "Look around first" means Home, not another question.
                  if (!entryKind) triedRef.current = true
                  onSkipLink()
                }}
                onSignIn={onSignIn}
                showMobile={phoneOtpEnabled}
                consent={consent}
                consentText={FOLLOWUP_CONSENT_TEXT}
                onChangeConsent={setConsent}
              />
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Backdrop>
  )
}

/** The first minute, the privacy promise and the earbuds step keep the calm dark look. */
function NightBackdrop({ children }: { children: React.ReactNode }) {
  return (
    <Night>
      <WelcomeAtmosphere>{children}</WelcomeAtmosphere>
    </Night>
  )
}

function DayBackdrop({ children }: { children: React.ReactNode }) {
  return <View style={styles.day}>{children}</View>
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  day: { flex: 1, backgroundColor: PraaniTheme.canvas },
  landing: { flexGrow: 1 },
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
    minHeight: '100%',
  },
  step: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingVertical: 12,
  },
  stepSoft: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  stepPlain: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingVertical: 8,
  },
  logo: { marginBottom: 16 },
  logoSmall: { marginBottom: 16 },
  subQuiet: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: welcomeGatePalette.muted,
    textAlign: 'center',
  },
  otpTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 22,
    color: PraaniTheme.ink,
    marginBottom: 12,
    textAlign: 'center',
  },
  skipLink: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 8,
  },
  skipText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: welcomeGatePalette.muted,
  },
  errorText: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    color: PraaniTheme.danger,
    marginTop: 2,
    textAlign: 'center',
  },
})
