import AsyncStorage from '@react-native-async-storage/async-storage'
import { TrustStrip } from '../moment/next/components/TrustStrip'
import { clearPendingEntryPath } from '../utils/pendingEntryPath'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { Button } from '../components/ui/Button'
import { FormField, FormSection } from '../components/membership/FormPrimitives'
import { MembershipValueStack } from '../components/membership/MembershipValueStack'
import {
  PostPayFulfillmentForm,
  type PostPayFulfillmentErrors,
  type PostPayFulfillmentValues,
} from '../components/membership/PostPayFulfillmentForm'
import { StudioActionRow, StudioCard } from '../components/membership/StudioCard'
import { StudioFormShell } from '../components/membership/StudioFormShell'
import { CheckoutPreparingOverlay } from '../components/membership/CheckoutPreparingOverlay'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { EarbudsGiftCard } from '../components/earbuds/EarbudsGiftCard'
import { ProductCopy } from '../constants/ProductCopy'
import { paiseForPlan, planFromMemberType, rupeesForPlan } from '../constants/MembershipPricing'
import type { MemberType } from '../constants/MembershipPricing'
import { isIndianStateOrUt } from '../constants/IndianStates'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { useAppSelector } from '../hooks/useAppSelector'
import { useEntitlements } from '../hooks/useEntitlements'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { usePwaInstall } from '../hooks/usePwaInstall'
import {
  setDisplayName,
  setUsername,
  markDeviceWelcomeComplete,
  setEntitlements,
  setVerifiedIdentity,
  setMemberSessionActive,
  setGoogleMember,
  rememberGoogleMobile,
} from '../redux/billingSlice'
import { completeOnboarding } from '../redux/moodSlice'
import { getOrCreateInstallId } from '../services/billing/installId'
import { isValidIndianMobile, normalizeIndianMobile } from '../services/billing/indianPhone'
import { isTrustedPhoneMatch, selectPhoneTrust } from '../services/billing/phoneTrust'
import {
  checkMemberPhone,
  fetchMemberProfile,
  loginMemberWithOtp,
  registerMember,
  saveBillingDetails,
  verifyMemberOtpToken,
  linkGoogleMember,
  saveJoinIdentity,
  saveReminderMobile,
} from '../services/billing/memberAuth'
import { GoogleReturn, isGoogleAuthUser, isGoogleMemberUsername } from '../services/auth/googleIdentity'
import { SignInScreen } from '../components/auth/SignInScreen'
import {
  getPhoneOtpSession,
  phoneOtpSessionMatches,
  clearPhoneOtpSession,
  isMsg91OtpAuthError,
} from '../services/auth/phoneOtpSession'
import { MobileOtpPanel } from '../components/auth/MobileOtpPanel'
import { validateOrganizationEmail } from '../services/billing/organizationEmail'
import {
  ensureKitAuthSession,
  refreshBillingEntitlements,
} from '../services/billing/runBillingSync'
import { getSupabase } from '../services/billing/supabase'
import { isBillingExplicitlyDisabled } from '../services/billing/billingConfig'
import {
  fetchOwnHeadphoneClaim,
  preloadRazorpayCheckout,
  recoverOpenPayment,
  startMembershipCheckout,
} from '../services/billing/kitCheckout'
import { BACKEND_V2 } from '../services/billing/backendCompat'
import {
  openPaymentReceipt,
  emailPaymentReceipt,
  fetchLatestCapturedPayment,
  ensureLatestInvoiceNumber,
  fetchBillingName,
  type CapturedPaymentSummary,
} from '../services/billing/paymentReceipt'
import type { MainStackParamList } from '../types'
import { leaveToMainOrBack, resetToMainHome } from '../utils/navigateToMain'
import { showUserMessage } from '../utils/showUserMessage'
import { toUserFacingError } from '../utils/userFacingError'
import { BillingNameSheet } from '../components/billing/BillingNameSheet'
import { reportError } from '../services/monitoring/reportError'
import { phoneOtpEnabled } from '../services/auth/phoneOtpFlags'
import { deriveOrganizationFromEmail } from '../services/billing/claimRules'
import {
  clearMembershipReturn,
  peekContinueGoogleRequest,
  peekMembershipReturn,
  rememberMembershipReturn,
  takeContinueGoogleRequest,
} from '../utils/membershipReturn'
import { getOAuthReturnState } from '../services/auth/oauthReturn'

/** Plan picked before the Google redirect, so the person lands back on details. */
const PENDING_PLAN_KEY = '@praani/pending_join_plan_v1'
function rememberPendingPlan(plan: string | null): void {
  // Same intent in localStorage too (survives private mode / a different tab after Google).
  rememberMembershipReturn(plan === 'corporate' || plan === 'other' ? plan : null)
  try {
    if (typeof sessionStorage === 'undefined') return
    if (plan) sessionStorage.setItem(PENDING_PLAN_KEY, plan)
    else sessionStorage.removeItem(PENDING_PLAN_KEY)
  } catch {
    /* ignore */
  }
}
function takePendingPlan(): string | null {
  let v: string | null = null
  try {
    if (typeof sessionStorage !== 'undefined') {
      v = sessionStorage.getItem(PENDING_PLAN_KEY)
      sessionStorage.removeItem(PENDING_PLAN_KEY)
    }
  } catch {
    /* ignore */
  }
  const durable = peekMembershipReturn()
  clearMembershipReturn()
  return v || durable?.plan || null
}

/** Coming back from Google (or handed over from www): open on sign-in, not the plan grid. */
function initialGoogleReturnFlow(): boolean {
  if (Platform.OS !== 'web') return false
  if (peekContinueGoogleRequest()) return true
  const { status } = getOAuthReturnState()
  return (status === 'pending' || status === 'failed') && Boolean(peekMembershipReturn())
}

const C = ProductCopy.membership

/** Localhost / Expo web only — walk post-Razorpay UI without charging. */
function isLocalPostPayPreview(routeMode?: string): boolean {
  // Never active on a real host: the preview skips payment and shows made-up member data.
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return false
  }
  try {
    const host = window.location.hostname
    if (host !== 'localhost' && host !== '127.0.0.1') {
      return false
    }
    const params = new URLSearchParams(window.location.search)
    return routeMode === 'previewPostPay' || params.get('preview') === 'postpay'
  } catch {
    return false
  }
}

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'KitJoin'>
  route: RouteProp<MainStackParamList, 'KitJoin'>
}

type Flow = 'plan' | 'details' | 'otp' | 'signIn' | 'paidConfirm' | 'billing' | 'member'

type FieldErrors = {
  name?: string
  mobile?: string
  organization?: string
  workEmail?: string
  billingAddress?: string
  billingMobile?: string
  billingEmployeeId?: string
  terms?: string
  plan?: string
}

export function KitJoinScreen({ navigation, route }: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const { isPro, planExpiresAt, username, displayName, installId } = useEntitlements()
  const phoneTrust = useAppSelector(selectPhoneTrust)
  const phoneOtpVerifiedPhone = useAppSelector((s) => s.billing?.phoneOtpVerifiedPhone ?? null)
  const phoneOtpSkipped = useAppSelector((s) => s.billing?.phoneOtpSkipped ?? false)
  const { isInstalled, isPhoneOrTablet, requestInstall } = usePwaInstall()
  const signInMode = route.params?.mode === 'signIn'
  const verifyMobileMode = phoneOtpEnabled && route.params?.mode === 'verifyMobile'
  const previewPostPay = isLocalPostPayPreview(route.params?.mode)

  // Shared /membership link honoured — forget it so reloading '/' later stays on Home.
  useEffect(() => {
    clearPendingEntryPath('/membership')
  }, [])

  // ── Redirect sign-in / verify-mobile to central OtpVerifyScreen ──────────
  // Trusted install: silent restore via empty-token login (same as Pay Now).
  useEffect(() => {
    if (signInMode || verifyMobileMode) {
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
              await refreshBillingEntitlements(dispatch)
            }
          } catch {
            /* fall through to OTP only if silent restore fails */
            navigation.replace('OtpVerify', {
              phone: phoneTrust.verifiedPhone ?? username ?? undefined,
              reason: signInMode ? 'signin' : 'payment-gate',
            })
            return
          }
          leaveToMainOrBack(navigation)
        })()
        return
      }
      navigation.replace('OtpVerify', {
        phone: username ?? undefined,
        reason: signInMode ? 'signin' : 'payment-gate',
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [busy, setBusy] = useState(false)
  const [checkoutStatus, setCheckoutStatus] = useState<string | null>(null)
  const [paymentDeferred, setPaymentDeferred] = useState(false)
  const billingOff = isBillingExplicitlyDisabled()
  const [receiptBusy, setReceiptBusy] = useState(false)
  const [emailBusy, setEmailBusy] = useState(false)
  const [nameSheet, setNameSheet] = useState<null | 'download' | 'email'>(null)
  const [nameDraft, setNameDraft] = useState('')
  const [nameBusy, setNameBusy] = useState(false)
  const [nameError, setNameError] = useState<string | null>(null)
  const [flow, setFlow] = useState<Flow>(
    previewPostPay
      ? 'billing'
      : signInMode || verifyMobileMode || initialGoogleReturnFlow()
        ? 'signIn'
        : 'plan'
  )
  // www → praani.app hand-off: carry on straight to Google on this origin.
  const [autoContinueGoogle] = useState(() => !previewPostPay && takeContinueGoogleRequest())
  // Plan restored after Google; both the session check and the sign-in listener may ask.
  const resumedPlanRef = useRef<'corporate' | 'other' | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const flowFade = useRef(new Animated.Value(1)).current
  const flowFadeReady = useRef(false)
  useEffect(() => {
    if (!flowFadeReady.current) {
      flowFadeReady.current = true
      return
    }
    if (reducedMotion || (flow !== 'plan' && flow !== 'details' && flow !== 'signIn')) {
      flowFade.setValue(1)
      return
    }
    flowFade.setValue(0)
    Animated.timing(flowFade, {
      toValue: 1,
      duration: 180,
      useNativeDriver: Platform.OS !== 'web',
    }).start()
  }, [flow, flowFade, reducedMotion])
  const [name, setName] = useState(previewPostPay ? 'Preview Member' : displayName ?? '')
  const [mobile, setMobile] = useState(previewPostPay ? '9999999999' : username ?? '')
  const [organization, setOrganization] = useState(previewPostPay ? 'Preview Corp' : '')
  const [workEmail, setWorkEmail] = useState('')
  const [memberType, setMemberType] = useState<MemberType | null>('corporate')
  const [showCompany, setShowCompany] = useState(previewPostPay)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [paid, setPaid] = useState(previewPostPay || isPro)
  const [claimed, setClaimed] = useState(false)
  const [claimStatus, setClaimStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [googleSignedIn, setGoogleSignedIn] = useState(false)
  const googleSignedInRef = useRef(false)
  googleSignedInRef.current = googleSignedIn || googleSignedInRef.current
  const googleLinked = useRef(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [justPaid, setJustPaid] = useState(previewPostPay)
  const [paidSummary, setPaidSummary] = useState<CapturedPaymentSummary | null>(null)
  /** Hide OTP UI while restoring a device-verified member session. */
  const [silentSignIn, setSilentSignIn] = useState(false)
  const silentSignInAttemptedRef = useRef(false)
  const [fulfillment, setFulfillment] = useState<PostPayFulfillmentValues>({
    organizationName: previewPostPay ? 'Preview Corp' : '',
    workEmail: previewPostPay ? 'member@previewcorp.in' : '',
    employeeId: '',
    mobile: previewPostPay ? '9999999999' : username ?? '',
    address: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    shipSame: true,
    shipName: previewPostPay ? 'Preview Member' : displayName ?? '',
    shipAddress: '',
    shipAddressLine2: '',
    shipCity: '',
    shipState: '',
    shipPincode: '',
    shipMobile: previewPostPay ? '9999999999' : username ?? '',
  })
  const [fulfillmentErrors, setFulfillmentErrors] = useState<PostPayFulfillmentErrors>({})

  const setFulfillmentField = <K extends keyof PostPayFulfillmentValues>(
    key: K,
    value: PostPayFulfillmentValues[K]
  ) => {
    setFulfillment((prev) => ({ ...prev, [key]: value }))
  }

  useEffect(() => {
    if (!checkoutStatus || Platform.OS !== 'web' || typeof window === 'undefined') {
      return undefined
    }
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [checkoutStatus])

  const plan = planFromMemberType(memberType)
  const price = rupeesForPlan(plan)
  const isCorporatePlan = memberType === 'corporate'

  // Keep join form aligned with Redux identity (onboarding / prior OTP).
  useEffect(() => {
    if (previewPostPay) {
      return
    }
    if (displayName?.trim()) {
      setName((prev) => (prev.trim() ? prev : displayName.trim()))
    }
    const trusted = phoneTrust.verifiedPhone || username
    if (trusted) {
      setMobile((prev) => (prev ? prev : trusted))
    }
  }, [displayName, username, phoneTrust.verifiedPhone, previewPostPay])

  // Warm Razorpay only when billing is live — never when preview disables checkout.
  useEffect(() => {
    if (billingOff) {
      return
    }
    if (flow === 'details' || flow === 'plan') {
      preloadRazorpayCheckout()
    }
  }, [flow, billingOff])

  useEffect(() => {
    if (!previewPostPay) {
      return
    }
    dispatch(completeOnboarding())
    dispatch(markDeviceWelcomeComplete())
    dispatch(setDisplayName('Preview Member'))
    dispatch(setUsername('9999999999'))
    dispatch(
      setEntitlements({
        isPro: true,
        planExpiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000,
        linkedEmail: null,
        username: '9999999999',
        fullName: 'Preview Member',
      })
    )
    setPaid(true)
    setJustPaid(true)
    setPaidSummary({
      id: 'preview',
      razorpayPaymentId: 'pay_preview',
      razorpayOrderId: 'order_preview',
      amountPaise: paiseForPlan('annual_corporate'),
      plan: 'annual_corporate',
      periodEnd: null,
      paidAt: new Date().toISOString(),
      invoiceNumber: 'PR/26-27/000001',
      billingOrganization: null,
      billingAddress: null,
      billingMobile: null,
      billingEmployeeId: null,
      billingCity: null,
      billingState: null,
    })
    setFlow('paidConfirm')
    setClaimed(false)
    setFulfillment((prev) => ({
      ...prev,
      organizationName: 'Preview Corp',
      workEmail: 'member@previewcorp.in',
      mobile: '9999999999',
      shipSame: true,
      shipName: 'Preview Member',
      shipMobile: '9999999999',
    }))
  }, [dispatch, previewPostPay])

  const refresh = useCallback(async () => {
    if (previewPostPay) {
      return
    }
    try {
      await ensureKitAuthSession()
    } catch {
      /* register / otp-login creates session */
    }
    const supabase = getSupabase()
    if (!supabase) {
      return
    }
    const profile = await fetchMemberProfile(supabase)
    if (profile.fullName) {
      setName(profile.fullName)
    }
    const profilePhone = isGoogleMemberUsername(profile.username)
      ? normalizeIndianMobile(profile.reminderMobile || '')
      : normalizeIndianMobile(profile.reminderMobile || profile.username || '')
    if (isValidIndianMobile(profilePhone)) {
      setMobile(profilePhone)
    }
    if (profile.organizationName) {
      setOrganization(profile.organizationName)
      setShowCompany(true)
      setFulfillment((prev) => ({
        ...prev,
        organizationName: profile.organizationName || prev.organizationName,
      }))
    }
    if (profile.billingAddress) {
      setFulfillment((prev) => ({ ...prev, address: profile.billingAddress || prev.address }))
    }
    if (profile.billingAddressLine2) {
      setFulfillment((prev) => ({
        ...prev,
        addressLine2: profile.billingAddressLine2 || prev.addressLine2,
      }))
    }
    if (profile.billingCity) {
      setFulfillment((prev) => ({ ...prev, city: profile.billingCity || prev.city }))
    }
    if (profile.billingState) {
      setFulfillment((prev) => ({ ...prev, state: profile.billingState || prev.state }))
    }
    if (profile.billingPincode) {
      setFulfillment((prev) => ({ ...prev, pincode: profile.billingPincode || prev.pincode }))
    }
    if (profile.billingMobile) {
      setFulfillment((prev) => ({ ...prev, mobile: profile.billingMobile || prev.mobile }))
    } else if (isValidIndianMobile(profilePhone)) {
      setFulfillment((prev) => ({ ...prev, mobile: profilePhone }))
    }
    if (profile.billingEmployeeId) {
      setFulfillment((prev) => ({
        ...prev,
        employeeId: profile.billingEmployeeId || prev.employeeId,
      }))
    }
    if (profile.workEmail) {
      setWorkEmail(profile.workEmail)
      setFulfillment((prev) => ({ ...prev, workEmail: profile.workEmail || prev.workEmail }))
    }
    if (profile.fullName) {
      setFulfillment((prev) => ({ ...prev, shipName: profile.fullName || prev.shipName }))
    }
    if (profile.memberType) {
      setMemberType(profile.memberType)
    }
    let payment = await fetchLatestCapturedPayment(supabase)
    const { data: sessionData } = await supabase.auth.getSession()
    const google = isGoogleAuthUser(sessionData.session?.user)
    setGoogleSignedIn(google)
    if (google) {
      const pendingPlan = takePendingPlan() ?? resumedPlanRef.current
      if (pendingPlan === 'corporate' || pendingPlan === 'other') {
        resumedPlanRef.current = pendingPlan
      }
      if ((pendingPlan === 'corporate' || pendingPlan === 'other') && !Boolean(payment) && !isPro) {
        setMemberType(pendingPlan)
        setFlow((current) => (current === 'plan' || current === 'signIn' ? 'details' : current))
      }
    }
    if (google && !googleLinked.current) {
      try {
        const linked = await linkGoogleMember(supabase)
        googleLinked.current = true
        if (linked.fullName) setName((current) => current || linked.fullName || '')
        dispatch(
          setGoogleMember({
            email: linked.authEmail,
            name: linked.fullName,
            needsMobile: Boolean(linked.needsMobile),
          })
        )
      } catch {
        googleLinked.current = false
      }
    }
    if (!payment && sessionData.session) {
      const recovered = await recoverOpenPayment(supabase)
      if (recovered === 'captured') {
        payment = await fetchLatestCapturedPayment(supabase)
      } else if (recovered === 'pending') {
        setError(C.paymentConfirmingBody)
      } else if (recovered === 'failed') {
        setError(C.paymentNotConfirmed)
      }
    }
    const isPaid = Boolean(payment) || isPro
    setPaid(isPaid)
    if (payment) {
      setPaidSummary(payment)
    }
    if (isPaid) {
      setFlow((current) => {
        // Don't interrupt active OTP / sign-in / first-time confirm.
        if (
          current === 'otp' ||
          current === 'signIn' ||
          current === 'paidConfirm' ||
          current === 'billing'
        ) {
          return current
        }
        return 'member'
      })
    }
    const claim = await fetchOwnHeadphoneClaim(supabase)
    setClaimed(Boolean(claim))
    setClaimStatus(claim?.status ?? null)
    await refreshBillingEntitlements(dispatch)
  }, [dispatch, isPro, previewPostPay])

  // A slow Google return can land after the first refresh: pick it up when it does.
  useEffect(() => {
    const supabase = getSupabase()
    if (!supabase) return undefined
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== 'SIGNED_IN' || !isGoogleAuthUser(session?.user)) return
      // Only the first Google landing; tab refocus also emits SIGNED_IN.
      if (googleSignedInRef.current) return
      googleSignedInRef.current = true
      void refresh().catch(() => undefined)
    })
    return () => data.subscription.unsubscribe()
  }, [refresh])

  useEffect(() => {
    void (async () => {
      try {
        await refresh()
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        setError(toUserFacingError(e, C.errors.unavailable))
        void reportError({
          errorType: 'api',
          message: msg,
          context: { screen: 'KitJoin', step: 'refresh' },
        })
      }
    })()
  }, [refresh])

  const resolveInstallId = async () => installId || (await getOrCreateInstallId())

  const downloadReceipt = async (
    supabase: NonNullable<ReturnType<typeof getSupabase>>,
    memberName: string,
    confirm: boolean
  ) => {
    await openPaymentReceipt(supabase, {
      memberName,
      organizationName: organization.trim(),
      confirmBillingName: confirm,
    })
    showUserMessage(C.receipt, C.receiptSaved)
  }

  const emailReceipt = async (
    supabase: NonNullable<ReturnType<typeof getSupabase>>,
    memberName: string,
    confirm: boolean
  ) => {
    const sentTo = await emailPaymentReceipt(supabase, {
      memberName,
      organizationName: organization.trim(),
      confirmBillingName: confirm,
    })
    showUserMessage(C.receipt, C.receiptEmailed.replace('{email}', sentTo))
  }

  /** First receipt asks for the name once; later downloads/emails go straight through. */
  const onDownloadReceipt = async () => {
    if (previewPostPay) {
      showUserMessage(C.receipt, 'Preview mode — real PDF needs a captured payment.')
      return
    }
    setReceiptBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const state = await fetchBillingName(supabase)
      if (state.confirmed && state.name) {
        await downloadReceipt(supabase, state.name, false)
        return
      }
      setNameDraft(state.suggested ?? (name.trim() || displayName?.trim() || ''))
      setNameError(null)
      setNameSheet('download')
    } catch (e) {
      showUserMessage(C.receipt, toUserFacingError(e, C.errors.receiptFailed))
    } finally {
      setReceiptBusy(false)
    }
  }

  const onEmailReceipt = async () => {
    if (previewPostPay) {
      showUserMessage(C.receipt, 'Preview mode: email needs a captured payment.')
      return
    }
    setEmailBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const state = await fetchBillingName(supabase)
      if (state.confirmed && state.name) {
        await emailReceipt(supabase, state.name, false)
        return
      }
      setNameDraft(state.suggested ?? (name.trim() || displayName?.trim() || ''))
      setNameError(null)
      setNameSheet('email')
    } catch (e) {
      showUserMessage(C.receipt, toUserFacingError(e, C.errors.receiptEmailFailed))
    } finally {
      setEmailBusy(false)
    }
  }

  const onSubmitBillingName = async (memberName: string) => {
    const supabase = getSupabase()
    if (!supabase) return
    setNameBusy(true)
    setNameError(null)
    try {
      if (nameSheet === 'email') {
        await emailReceipt(supabase, memberName, true)
      } else {
        await downloadReceipt(supabase, memberName, true)
      }
      setNameSheet(null)
    } catch (e) {
      setNameError(toUserFacingError(e, C.errors.receiptFailed))
    } finally {
      setNameBusy(false)
    }
  }

  const leaveAfterAuth = () => {
    if (signInMode || verifyMobileMode) {
      resetToMainHome(navigation)
    }
  }

  const goBack = () => {
    if (busy || checkoutStatus) {
      return
    }
    setError(null)
    setFieldErrors({})
    if (flow === 'signIn') {
      if (signInMode || verifyMobileMode) {
        if (navigation.canGoBack()) {
          navigation.goBack()
          return
        }
        leaveToMainOrBack(navigation)
        return
      }
      setFlow('plan')
      return
    }
    if (flow === 'otp') {
      setFlow('details')
      return
    }
    if (flow === 'details') {
      setFlow('plan')
      return
    }
    if (flow === 'paidConfirm') {
      return
    }
    if (flow === 'billing' && justPaid) {
      setFlow('paidConfirm')
      return
    }
    if (navigation.canGoBack()) {
      navigation.goBack()
      return
    }
    // From onboarding, KitJoin can be the only stack screen —
    // goBack() is a no-op, so fall through to Home.
    leaveToMainOrBack(navigation)
  }

  const runCheckout = async (
    supabase: NonNullable<ReturnType<typeof getSupabase>>,
    type: MemberType
  ) => {
    setCheckoutStatus(C.paymentConfirmingBody)
    try {
      const recovered = await recoverOpenPayment(supabase)
      if (recovered === 'captured') {
        setCheckoutStatus(null)
        await enterPaidConfirm(supabase)
        return
      }
      if (recovered === 'pending') {
        setCheckoutStatus(null)
        setError(C.paymentConfirmingBody)
        return
      }
      if (recovered === 'failed') {
        // Previous abandoned attempt — start a fresh checkout; don't leave the error up.
        setError(null)
      }
      setCheckoutStatus(C.checkoutPreparingTitle)
      const contact =
        normalizeIndianMobile(mobile) ||
        phoneTrust.verifiedPhone ||
        normalizeIndianMobile(username || '') ||
        undefined
      await startMembershipCheckout(supabase, type, {
        onCheckoutReady: () => {
          // Drop overlay before Razorpay mounts so first open is clickable.
          setCheckoutStatus(null)
        },
        prefill: {
          contact: contact && isValidIndianMobile(contact) ? contact : undefined,
          name: name.trim() || phoneTrust.displayName || displayName || undefined,
        },
      })
      setCheckoutStatus(C.checkoutConfirmingStatus)
      setError(null)
      await enterPaidConfirm(supabase)
    } finally {
      setCheckoutStatus(null)
    }
  }

  const seedFulfillmentFromJoin = () => {
    setFulfillment((prev) => ({
      ...prev,
      organizationName: organization.trim() || prev.organizationName,
      workEmail: workEmail.trim() || prev.workEmail,
      mobile: normalizeIndianMobile(mobile) || prev.mobile,
      shipName: name.trim() || prev.shipName,
      shipMobile: normalizeIndianMobile(mobile) || prev.shipMobile,
    }))
  }

  const enterPaidConfirm = async (supabase: NonNullable<ReturnType<typeof getSupabase>>) => {
    setPaid(true)
    setJustPaid(true)
    seedFulfillmentFromJoin()
    const summary = await ensureLatestInvoiceNumber(supabase, {
      memberName: name.trim(),
      organizationName: organization.trim(),
    })
    if (summary) {
      setPaidSummary(summary)
    }
    await refreshBillingEntitlements(dispatch)
    const profile = await fetchMemberProfile(supabase)
    const hasBilling = Boolean(
      (summary?.billingAddress && summary?.billingMobile) ||
        (profile.billingAddress && profile.billingMobile)
    )
    if (hasBilling) {
      if (profile.billingAddress) {
        setFulfillment((prev) => ({
          ...prev,
          address: profile.billingAddress || prev.address,
          addressLine2: profile.billingAddressLine2 || prev.addressLine2,
          city: profile.billingCity || prev.city,
          state: profile.billingState || prev.state,
          pincode: profile.billingPincode || prev.pincode,
          mobile: profile.billingMobile || prev.mobile,
        }))
      }
      setFlow('member')
      return
    }
    setFlow('paidConfirm')
  }

  const validateJoin = (): boolean => {
    const next: FieldErrors = {}
    if (!memberType) {
      next.plan = C.errors.plan
    }
    if (name.trim().length < 2) {
      next.name = C.errors.name
    }
    if (!phoneOtpEnabled) {
      // Google-only: no mobile at payment. Name on receipt is collected here; mobile comes on the earbuds form.
    } else if (mobile.trim() && !isValidIndianMobile(mobile)) {
      next.mobile = C.errors.mobile
    } else if (!googleSignedIn && !isValidIndianMobile(mobile)) {
      next.mobile = C.errors.mobile
    }
    if (phoneOtpEnabled && memberType === 'corporate' && !organization.trim()) {
      next.organization = C.errors.organization
    }
    if (memberType === 'corporate') {
      const emailErr = validateOrganizationEmail(workEmail)
      if (emailErr) {
        next.workEmail =
          emailErr === ProductCopy.shipping.errors.organizationEmailRequired
            ? C.errors.workEmail
            : C.errors.workEmailInvalid
      }
    }
    if (!acceptedTerms) {
      next.terms = C.errors.terms
    }
    setFieldErrors(next)
    return Object.keys(next).length === 0
  }

  const applyAuthProfile = (
    profile: {
      fullName?: string | null
      username?: string | null
    },
    phone: string
  ) => {
    const resolvedPhone = profile.username || normalizeIndianMobile(phone)
    const resolvedName = profile.fullName || name.trim() || null
    // setMemberSessionActive upgrades identity: marks isPhoneVerified = true, a real session exists.
    dispatch(setMemberSessionActive({ phone: resolvedPhone, name: resolvedName }))
    dispatch(completeOnboarding())
    dispatch(markDeviceWelcomeComplete())
  }

  const onPay = async () => {
    setError(null)
    if (!validateJoin() || !memberType) {
      setCheckoutStatus(null)
      return
    }
    // Razorpay out of scope for this build — honest non-broken deferral (no dead checkout).
    if (billingOff) {
      const planKey = memberType === 'corporate' ? 'annual_corporate' : 'annual_full'
      try {
        await AsyncStorage.setItem(
          '@praani/membership_plan_intent_v1',
          JSON.stringify({
            memberType,
            planKey,
            name: name.trim(),
            mobile: normalizeIndianMobile(mobile),
            organization: organization.trim(),
            savedAt: new Date().toISOString(),
          })
        )
      } catch {
        /* ignore — still show honest UI */
      }
      setCheckoutStatus(null)
      setBusy(false)
      setPaymentDeferred(true)
      return
    }
    if (Platform.OS !== 'web') {
      setCheckoutStatus(null)
      setError(C.payOnWeb)
      return
    }
    const digits = normalizeIndianMobile(mobile)
    const supabase = getSupabase()
    if (!supabase) {
      setCheckoutStatus(null)
      setError(C.errors.unavailable)
      return
    }

    setBusy(true)
    try {
      await ensureKitAuthSession()
      if (googleSignedIn) {
        await linkGoogleMember(supabase)
        await saveJoinIdentity(supabase, {
          fullName: name.trim(),
          organizationName:
            organization.trim() ||
            (memberType === 'corporate' ? deriveOrganizationFromEmail(workEmail.trim()) : ''),
          workEmail: workEmail.trim(),
          workEmailDeclared: memberType === 'corporate' && acceptedTerms,
        })
        if (phoneOtpEnabled && isValidIndianMobile(digits)) {
          await saveReminderMobile(supabase, digits)
          dispatch(rememberGoogleMobile(digits))
        }
        dispatch(
          setGoogleMember({
            email: null,
            name: name.trim() || null,
            needsMobile: false,
          })
        )
        await runCheckout(supabase, memberType)
        return
      }
      if (!phoneOtpEnabled) {
        // Google is the only way in while phone OTP is off.
        rememberPendingPlan(memberType)
        setBusy(false)
        setCheckoutStatus(null)
        setFlow('signIn')
        return
      }
      const check = await checkMemberPhone(supabase, digits)
      const profile = await fetchMemberProfile(supabase)
      const signedInAsPhone =
        Boolean(profile.username) && normalizeIndianMobile(profile.username || '') === digits

      // Redux identity from onboarding OTP or member sign-in on this device.
      // Once verified on this install, never ask for OTP again on this device.
      const resolvedDigits =
        phoneTrust.isTrustedOnThisInstall && phoneTrust.verifiedPhone
          ? phoneTrust.verifiedPhone
          : digits
      const deviceAlreadyVerified =
        phoneTrust.isTrustedOnThisInstall || isTrustedPhoneMatch(phoneTrust, digits)

      const proceedWithoutOtp = async (authProfile: typeof profile) => {
        setMobile(resolvedDigits)
        applyAuthProfile(authProfile, resolvedDigits)
        await refreshBillingEntitlements(dispatch)
        const payment = await fetchLatestCapturedPayment(supabase)
        if (payment) {
          setCheckoutStatus(null)
          setPaidSummary(payment)
          setPaid(true)
          await refresh()
          setFlow('member')
          return
        }
        const type = authProfile.memberType || memberType
        if (!type) {
          throw new Error(C.errors.plan)
        }
        await runCheckout(supabase, type)
      }

      // Active Supabase session is already this member — never re-OTP.
      if (check.exists && signedInAsPhone) {
        await proceedWithoutOtp(profile)
        return
      }

      // Device-verified for this mobile (onboarding / prior OTP) — never re-OTP.
      if (deviceAlreadyVerified) {
        if (check.exists) {
          let authProfile = profile
          if (!signedInAsPhone) {
            authProfile = await loginMemberWithOtp(supabase, {
              phone: resolvedDigits,
              accessToken: '',
              installId: await resolveInstallId(),
            })
          }
          await proceedWithoutOtp(authProfile)
          return
        }
        // New member, phone already attested on this install — register without SMS.
        await completeJoinPay('', resolvedDigits)
        return
      }

      const session = getPhoneOtpSession()
      // Prefer a fresh widget JWT from this screen; otherwise rely on onboarding
      // install attestation (empty token) — never invent a blank JWT when Redux
      // alone says verified (that caused AuthenticationFailure / otpRequired).
      if (session && phoneOtpSessionMatches(digits)) {
        await completeJoinPay(session.accessToken, digits)
        return
      }

      // No prior mobile verification on this device — OTP required before pay.
      // Skip otpGateNotice when already trusted (different number only path above).
      setCheckoutStatus(null)
      setBusy(false)
      if (!phoneTrust.isTrustedOnThisInstall) {
        setError(C.errors.otpGateNotice)
      }
      setFlow('otp')
    } catch (e) {
      setCheckoutStatus(null)
      const msg = toUserFacingError(e, C.errors.paymentFailed)
      setError(msg)
      if (isMsg91OtpAuthError(msg)) {
        setFlow('otp')
      } else {
        showUserMessage('Payment', msg)
      }
    } finally {
      setBusy(false)
    }
  }

  const completeJoinPay = async (accessToken: string, verifiedPhone?: string) => {
    setBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const phone = normalizeIndianMobile(verifiedPhone || mobile)
      if (!isValidIndianMobile(phone)) {
        throw new Error(C.errors.mobile)
      }
      setMobile(phone)
      dispatch(setVerifiedIdentity({ phone, name: name.trim() || null }))
      await ensureKitAuthSession()
      // Will be upgraded to setMemberSessionActive after successful registerMember/loginMemberWithOtp below.
      const check = await checkMemberPhone(supabase, phone)
      if (check.exists) {
        const existing = await fetchMemberProfile(supabase)
        const signedInAsPhone =
          Boolean(existing.username) && normalizeIndianMobile(existing.username || '') === phone
        const profile = signedInAsPhone
          ? existing
          : await loginMemberWithOtp(supabase, {
              phone,
              accessToken,
              installId: await resolveInstallId(),
            })
        if (!signedInAsPhone) {
          clearPhoneOtpSession()
        }
        applyAuthProfile(profile, phone)
        await refreshBillingEntitlements(dispatch)
        const payment = await fetchLatestCapturedPayment(supabase)
        if (payment) {
          setPaidSummary(payment)
          setPaid(true)
          await refresh()
          setFlow('member')
          if (signInMode) {
            leaveAfterAuth()
          }
        } else {
          const type = profile.memberType || memberType
          if (!type) {
            throw new Error(C.errors.plan)
          }
          await runCheckout(supabase, type)
        }
        return
      }
      try {
        const profile = await registerMember(supabase, {
          fullName: name.trim(),
          phone,
          organizationName: organization.trim() || undefined,
          memberType: memberType!,
          workEmail: memberType === 'corporate' ? workEmail.trim() : undefined,
          workEmailDeclared: memberType === 'corporate' && acceptedTerms,
          installId: await resolveInstallId(),
          accessToken,
        })
        clearPhoneOtpSession()
        applyAuthProfile(profile, phone)
        await runCheckout(supabase, memberType!)
      } catch (regErr) {
        const raw = regErr instanceof Error ? regErr.message : ''
        if (!raw.toLowerCase().includes('already registered')) {
          throw regErr
        }
        // Token may already be burned by verify-otp-token — login via install attestation.
        try {
          const profile = await loginMemberWithOtp(supabase, {
            phone,
            accessToken: accessToken || '',
            installId: await resolveInstallId(),
          })
          clearPhoneOtpSession()
          applyAuthProfile(profile, phone)
          await refreshBillingEntitlements(dispatch)
          const payment = await fetchLatestCapturedPayment(supabase)
          if (payment) {
            setPaidSummary(payment)
            setPaid(true)
            await refresh()
            setFlow('member')
            if (signInMode) {
              leaveAfterAuth()
            }
            return
          }
          const type = profile.memberType || memberType
          if (!type) {
            setError(C.choosePlanToContinue)
            setFlow('plan')
            setPaid(false)
            return
          }
          setMemberType(type)
          await runCheckout(supabase, type)
        } catch {
          setError(C.errors.alreadyRegistered)
          setFlow('signIn')
          showUserMessage('Membership', C.errors.alreadyRegistered)
        }
      }
    } catch (e) {
      setCheckoutStatus(null)
      const raw = e instanceof Error ? e.message : ''
      const lower = raw.toLowerCase()
      if (lower.includes('already registered')) {
        setError(C.errors.alreadyRegistered)
        setFlow('signIn')
        showUserMessage('Membership', C.errors.alreadyRegistered)
      } else if (isMsg91OtpAuthError(raw)) {
        // Inline on the OTP step — no alert that kills the flow.
        setError(toUserFacingError(e, C.errors.otpRequired))
        setFlow('otp')
        clearPhoneOtpSession()
      } else if (lower.includes('confirming') || lower.includes('processing')) {
        const msg = toUserFacingError(e, C.errors.paymentConfirming)
        setError(msg)
        showUserMessage('Payment', msg)
      } else if (lower.includes('cancelled') || lower.includes('canceled')) {
        setError(null)
      } else {
        const msg = toUserFacingError(e, C.errors.paymentFailed)
        setError(msg)
        showUserMessage('Payment', msg)
      }
    } finally {
      setBusy(false)
      setCheckoutStatus(null)
    }
  }

  const onVerifyMobileDone = async (phone: string, accessToken: string) => {
    setBusy(true)
    setError(null)
    try {
      const digits = normalizeIndianMobile(phone)
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      if (!accessToken.trim()) {
        throw new Error(ProductCopy.otp.verifyFailed)
      }
      await ensureKitAuthSession()
      const installId = await resolveInstallId()
      const result = await verifyMemberOtpToken(supabase, {
        phone: digits,
        accessToken,
        installId,
      })
      clearPhoneOtpSession()
      dispatch(setVerifiedIdentity({ phone: digits }))
      setMobile(digits)

      if (result.exists) {
        const profile = await loginMemberWithOtp(supabase, {
          phone: digits,
          accessToken: '',
          installId,
        })
        applyAuthProfile(profile, digits)
        await refreshBillingEntitlements(dispatch)
        leaveAfterAuth()
      } else {
        // OTP succeeded but this mobile is not a registered member yet.
        showUserMessage(
          'Mobile verified',
          'No membership account for this number yet. You can join from Membership.'
        )
        setError('No account for this mobile. Enter your name to join, or try a different number.')
      }
    } catch (e) {
      setError(toUserFacingError(e, ProductCopy.otp.verifyFailed))
    } finally {
      setBusy(false)
    }
  }

  const onSignInVerified = async (phone: string, accessToken: string) => {
    setBusy(true)
    setError(null)
    setSilentSignIn(true)
    setCheckoutStatus(C.signingInStatus)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const digits = normalizeIndianMobile(phone)
      if (!isValidIndianMobile(digits)) {
        throw new Error(C.errors.mobile)
      }
      const installId = await resolveInstallId()
      // Fresh MSG91 JWT — burn once, then login on install attestation.
      // Empty token — device already verified this mobile (skip OTP UI).
      if (accessToken.trim()) {
        await verifyMemberOtpToken(supabase, {
          phone: digits,
          accessToken: accessToken.trim(),
          installId,
        })
        clearPhoneOtpSession()
      }
      const profile = await loginMemberWithOtp(supabase, {
        phone: digits,
        accessToken: '',
        installId,
      })
      setMobile(digits)
      applyAuthProfile(profile, digits)
      await refreshBillingEntitlements(dispatch)
      const payment = await fetchLatestCapturedPayment(supabase)
      if (!payment) {
        // Unpaid returning member — continue checkout in join shell.
        if (profile.fullName) {
          setName(profile.fullName)
        }
        if (profile.memberType) {
          setMemberType(profile.memberType)
          setFlow('details')
        } else {
          setError(C.choosePlanToContinue)
          setFlow('plan')
        }
        setPaid(false)
        return
      }
      setPaid(true)
      setPaidSummary(payment)
      setFlow('member')
      if (signInMode) {
        leaveAfterAuth()
      }
    } catch (e) {
      setError(toUserFacingError(e, 'Sign in failed'))
      setSilentSignIn(false)
    } finally {
      setBusy(false)
      setCheckoutStatus(null)
      setSilentSignIn(false)
    }
  }

  // Existing member + phone already verified on this device → skip OTP screen.
  useEffect(() => {
    if (!phoneOtpEnabled || flow !== 'signIn' || verifyMobileMode || previewPostPay) {
      if (flow !== 'signIn') {
        silentSignInAttemptedRef.current = false
      }
      return
    }
    if (silentSignInAttemptedRef.current || busy || silentSignIn) {
      return
    }

    const digits = normalizeIndianMobile(mobile || username || phoneOtpVerifiedPhone || '')
    if (!isValidIndianMobile(digits)) {
      return
    }

    const verifiedDigits = normalizeIndianMobile(phoneOtpVerifiedPhone || '')
    const deviceVerified =
      isValidIndianMobile(verifiedDigits) && verifiedDigits === digits && !phoneOtpSkipped
    const sessionReady = phoneOtpSessionMatches(digits)

    if (!deviceVerified && !sessionReady) {
      return
    }

    silentSignInAttemptedRef.current = true
    setSilentSignIn(true)
    const session = getPhoneOtpSession()
    const token = sessionReady && session ? session.accessToken : ''
    void onSignInVerified(digits, token)
    // Intentionally once per visit to signIn with a known verified phone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    flow,
    verifyMobileMode,
    previewPostPay,
    mobile,
    username,
    phoneOtpVerifiedPhone,
    phoneOtpSkipped,
  ])

  const onContinueFromPaidConfirm = () => {
    seedFulfillmentFromJoin()
    setFlow('billing')
  }

  const onSaveBilling = async () => {
    setError(null)
    const billingMobile = normalizeIndianMobile(fulfillment.mobile || mobile)
    const next: PostPayFulfillmentErrors = {}
    if (fulfillment.address.trim().length < 8) {
      next.address = C.errors.address
    }
    if (fulfillment.city.trim().length < 2) {
      next.city = C.errors.city
    }
    if (!isIndianStateOrUt(fulfillment.state)) {
      next.state = C.errors.state
    }
    if (!/^\d{6}$/.test(fulfillment.pincode.trim())) {
      next.pincode = C.errors.pincode
    }
    if (!isValidIndianMobile(billingMobile)) {
      next.mobile = C.errors.mobile
    }
    setFulfillmentErrors(next)
    if (Object.keys(next).length > 0) {
      return
    }

    if (previewPostPay) {
      setOrganization(fulfillment.organizationName.trim() || organization.trim())
      setWorkEmail(fulfillment.workEmail.trim() || workEmail.trim())
      setFlow('member')
      return
    }

    setBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const saved = await saveBillingDetails(supabase, {
        organizationName: fulfillment.organizationName.trim() || organization.trim() || undefined,
        billingAddress: fulfillment.address.trim(),
        billingAddressLine2: fulfillment.addressLine2.trim(),
        billingCity: fulfillment.city.trim(),
        billingState: fulfillment.state.trim(),
        billingPincode: fulfillment.pincode.trim(),
        billingMobile,
        billingEmployeeId: fulfillment.employeeId.trim() || undefined,
        workEmail: fulfillment.workEmail.trim() || workEmail.trim() || undefined,
        workEmailDeclared: memberType === 'corporate' && acceptedTerms,
      })
      setOrganization(saved.organizationName || organization)
      setWorkEmail(saved.workEmail || workEmail)
      // Welcome Kit is claimed on a dedicated next step — not here.
      setFlow('member')
    } catch (e) {
      setError(toUserFacingError(e, C.errors.unavailable))
    } finally {
      setBusy(false)
    }
  }

  const expiresLabel =
    planExpiresAt != null
      ? new Date(planExpiresAt).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : null

  const title =
    flow === 'otp'
      ? ProductCopy.otp.titleRequired
      : flow === 'signIn'
      ? silentSignIn
        ? C.signingInTitle
        : verifyMobileMode
        ? ProductCopy.otp.title
        : C.signInTitle
      : flow === 'plan'
      ? C.headline
      : flow === 'details'
      ? C.detailsHeadline
      : flow === 'paidConfirm'
      ? C.welcomeTitle
      : flow === 'billing'
      ? previewPostPay
        ? `${isCorporatePlan ? C.billingTitleCorporate : C.billingTitle} (local preview)`
        : isCorporatePlan
        ? C.billingTitleCorporate
        : C.billingTitle
      : flow === 'member'
      ? previewPostPay
        ? `${C.memberActive} (local preview)`
        : C.memberActive
      : C.title

  const subtitle =
    flow === 'otp'
      ? ProductCopy.otp.subtitleRequired
      : flow === 'signIn'
      ? silentSignIn
        ? C.signingInStatus
        : verifyMobileMode
        ? ProductCopy.otp.subtitleRequired
        : C.signInSubtitle
      : flow === 'plan'
      ? billingOff
        ? 'Checkout opens soon.'
        : C.subhead
      : flow === 'details'
      ? billingOff
        ? 'Confirm details. We save your plan on this device — no charge until checkout is live.'
        : isCorporatePlan
        ? C.detailsSubheadCorporate
        : C.detailsSubheadPublic
      : flow === 'paidConfirm'
      ? C.paidConfirmSubtitle
      : flow === 'billing'
      ? isCorporatePlan
        ? C.billingSubtitleCorporate
        : C.billingSubtitle
      : undefined

  const onNextFromPlan = () => {
    setError(null)
    if (!memberType) {
      setFieldErrors({ plan: C.errors.plan })
      return
    }
    setFieldErrors({})
    setMemberType((m) => (m === 'other' ? m : 'corporate'))
    if (!phoneOtpEnabled && !googleSignedIn) {
      rememberPendingPlan(memberType === 'other' ? 'other' : 'corporate')
      setFlow('signIn')
      return
    }
    setFlow('details')
  }

  const chooseStandard = () => {
    setError(null)
    setFieldErrors({})
    setMemberType('other')
    if (!phoneOtpEnabled && !googleSignedIn) {
      rememberPendingPlan('other')
      setFlow('signIn')
      return
    }
    setFlow('details')
  }

  const footerAction = () => {
    if (busy || checkoutStatus) {
      return
    }
    if (flow === 'plan') {
      onNextFromPlan()
    } else if (flow === 'details') {
      void onPay()
    } else if (flow === 'paidConfirm') {
      if (isCorporatePlan) {
        navigation.navigate('HeadphoneClaim')
      } else {
        leaveToMainOrBack(navigation)
      }
    } else if (flow === 'billing') {
      void onSaveBilling()
    }
  }

  const footerLabel = (() => {
    if (checkoutStatus || busy) {
      return C.processing
    }
    if (flow === 'plan') {
      return C.planContinue
    }
    if (
      flow === 'details' &&
      (error === C.paymentConfirmingBody || error === C.paymentNotConfirmed)
    ) {
      return C.paymentTryAgain
    }
    if (flow === 'details') {
      if (billingOff) {
        return `Continue · ₹${price.toLocaleString('en-IN')}`
      }
      return `${C.pay} · ₹${price.toLocaleString('en-IN')}`
    }
    if (flow === 'paidConfirm') {
      return isCorporatePlan ? C.paidKitCta : C.enterStudio
    }
    if (flow === 'billing') {
      return isCorporatePlan ? C.billingSaveCorporate : C.billingSave
    }
    return C.continue
  })()

  const claimLabel =
    claimStatus === 'pending' || !claimStatus
      ? C.claimStatusPending
      : claimStatus === 'shipped'
      ? C.claimStatusShipped
      : claimStatus === 'delivered'
      ? C.claimStatusDelivered
      : claimStatus.charAt(0).toUpperCase() + claimStatus.slice(1)

  const planTitle =
    memberType === 'corporate'
      ? C.planCorporate
      : memberType === 'test'
      ? C.planTest
      : C.planStandard

  // Pay stays tappable: tapping it with something missing shows exactly what to fix.
  const payDisabled = false
  const planDisabled = flow === 'plan' && !memberType

  const amountLabel = paidSummary
    ? `₹${Math.round(paidSummary.amountPaise / 100).toLocaleString('en-IN')}`
    : `₹${price.toLocaleString('en-IN')}`

  if (paymentDeferred) {
    const planName = memberType === 'corporate' ? C.planCorporate : C.planStandard
    const kitLine =
      memberType === 'corporate'
        ? 'Includes free Praani earbuds.'
        : 'Public Access — full studio for 12 months.'
    return (
      <Animated.View style={{ flex: 1, opacity: flowFade }}>
        <StudioFormShell
          title="Keep your desk-day resets."
          subtitle={`${planName} · ₹${price.toLocaleString('en-IN')}. ${kitLine}`}
          onBack={() => {
            setPaymentDeferred(false)
            setFlow('details')
          }}
          contentMaxWidth={480}
          footer={
            <View style={styles.footer}>
              <Text style={styles.deferredNote}>
                Membership checkout is not live in this build yet. Your plan choice is saved on this
                device. No charge. No broken payment link.
              </Text>
              <Button
                label="Back to Home"
                onPress={() => leaveToMainOrBack(navigation)}
                fullWidth
              />
              <Button
                label="Change plan"
                onPress={() => {
                  setPaymentDeferred(false)
                  setFlow('plan')
                }}
                variant="ghost"
                fullWidth
              />
            </View>
          }
        >
          <StudioCard>
            <Text style={styles.deferredLead}>
              {`Corporate employee plan ₹${rupeesForPlan('annual_corporate').toLocaleString(
                'en-IN'
              )}, or ₹${rupeesForPlan('annual_full').toLocaleString('en-IN')} for 12 months.`}
            </Text>
            {memberType === 'corporate' ? (
              <Text style={styles.deferredKit}>Free Praani earbuds come with this plan.</Text>
            ) : null}
          </StudioCard>
        </StudioFormShell>
      </Animated.View>
    )
  }

  if (flow === 'signIn' && !silentSignIn) {
    return (
      <SignInScreen
        returnPath={GoogleReturn.membership}
        error={error}
        onBack={goBack}
        autoStart={autoContinueGoogle}
        onGoogleSignedIn={() => {
          setGoogleSignedIn(true)
          const pendingPlan = takePendingPlan() ?? resumedPlanRef.current
          if (pendingPlan === 'corporate' || pendingPlan === 'other') {
            resumedPlanRef.current = pendingPlan
            setMemberType(pendingPlan)
            setFlow('details')
          } else {
            setFlow('plan')
          }
          // Paid members go to their member view; also links the Google member row.
          void refresh().catch(() => undefined)
        }}
        mobile={
          <MobileOtpPanel
            initialPhone={mobile}
            initialName={name || displayName || ''}
            allowEditPhone
            allowEditName={false}
            allowSkip={false}
            requireExistingMember={!verifyMobileMode}
            title=""
            subtitle=""
            notice={error}
            onNameChange={(n) => setName(n)}
            onPhoneChange={(p) => setMobile(p)}
            onNotRegistered={
              verifyMobileMode
                ? undefined
                : (phone) => {
                    setMobile(phone)
                    setError(ProductCopy.otp.notRegistered)
                    setFlow('details')
                  }
            }
            onReuseDeviceVerification={
              verifyMobileMode
                ? undefined
                : (phone) => {
                    void onSignInVerified(phone, '')
                  }
            }
            onVerified={({ phone, accessToken, name: verifiedName }) => {
              const resolvedName = verifiedName || name.trim() || displayName || ''
              if (resolvedName) {
                setName(resolvedName)
                dispatch(setDisplayName(resolvedName))
              }
              if (verifyMobileMode) {
                void onVerifyMobileDone(phone, accessToken)
                return
              }
              void onSignInVerified(phone, accessToken)
            }}
          />
        }
      />
    )
  }

  return (
    <Animated.View style={{ flex: 1, opacity: flowFade }}>
      <StudioFormShell
        title={title}
        subtitle={subtitle}
        onBack={goBack}
        keyboardAvoid
        contentMaxWidth={flow === 'plan' ? 760 : 480}
        footer={
          flow !== 'member' && flow !== 'otp' && flow !== 'signIn' ? (
            <View style={styles.footer}>
              {error ? <Text style={styles.error}>{error}</Text> : null}
              {flow === 'details' ? (
                <View style={styles.termsRow}>
                  <Pressable
                    onPress={() => {
                      setAcceptedTerms((v) => !v)
                      setFieldErrors((prev) => ({ ...prev, terms: undefined }))
                    }}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: acceptedTerms }}
                    accessibilityLabel={C.acceptTerms}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={styles.checkboxHit}
                  >
                    <View style={[styles.checkbox, acceptedTerms && styles.checkboxOn]}>
                      {acceptedTerms ? <Text style={styles.checkMark}>✓</Text> : null}
                    </View>
                  </Pressable>
                  <Text style={styles.termsText}>
                    I agree to the{' '}
                    <Text
                      style={styles.termsLink}
                      onPress={() => navigation.navigate('LegalDocument', { doc: 'terms' })}
                    >
                      {C.termsLink}
                    </Text>
                    {', '}
                    <Text
                      style={styles.termsLink}
                      onPress={() => navigation.navigate('LegalDocument', { doc: 'privacy' })}
                    >
                      {C.privacyLink}
                    </Text>
                    {' and '}
                    <Text
                      style={styles.termsLink}
                      onPress={() => navigation.navigate('LegalDocument', { doc: 'refund' })}
                    >
                      {C.refundLink}
                    </Text>
                  </Text>
                </View>
              ) : null}
              {flow === 'details' && Object.keys(fieldErrors).filter((k) => k !== 'plan').length > 0 ? (
                <Text style={styles.error} accessibilityRole="alert">
                  {C.errors.fixHighlighted}
                </Text>
              ) : null}
              {fieldErrors.terms ? <Text style={styles.error}>{fieldErrors.terms}</Text> : null}
              {flow === 'plan' || flow === 'details' ? (
                <TrustStrip onOpen={() => (navigation as unknown as { navigate: (r: string) => void }).navigate('Trust')} />
              ) : null}
              {flow === 'details' ? <Text style={styles.payNote}>{C.payReassurance}</Text> : null}
              <Button
                label={footerLabel}
                onPress={footerAction}
                fullWidth
                loading={busy && !checkoutStatus}
                disabled={payDisabled || planDisabled || Boolean(checkoutStatus)}
              />
              {flow === 'plan' ? (
                <Pressable
                  onPress={chooseStandard}
                  style={styles.linkBtn}
                  accessibilityRole="button"
                  testID="plan-not-corporate"
                >
                  <Text style={styles.standardLinkText}>{C.notCorporateLink}</Text>
                </Pressable>
              ) : null}
              {flow === 'billing' && !previewPostPay ? (
                <Pressable
                  onPress={() => {
                    setFieldErrors({})
                    setFlow('member')
                  }}
                  style={styles.linkBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.linkText}>{C.billingSkip}</Text>
                </Pressable>
              ) : null}
            </View>
          ) : undefined
        }
      >
        {flow === 'paidConfirm' ? (
          <View style={styles.paidWrap}>
            {isCorporatePlan ? (
              <>
                <View style={styles.paidArt}>
                  <EarbudsGiftCard line="Delivered to your desk. Free with the corporate employee plan." />
                </View>
                <Text style={styles.paidTitle} accessibilityRole="header">
                  {C.paidKitTitle}
                </Text>
                <Text style={styles.paidBody}>{C.paidKitBody}</Text>
                <Text style={styles.paidShip}>{C.kitShipLine}</Text>
                <Pressable
                  onPress={() => leaveToMainOrBack(navigation)}
                  style={styles.paidLater}
                  accessibilityRole="button"
                >
                  <Text style={styles.linkText}>{C.paidKitLater}</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.paidTitle} accessibilityRole="header">
                  Membership is active.
                </Text>
                <Text style={styles.paidBody}>Every reset and course is open.</Text>
              </>
            )}
            <Text style={styles.paidReceipt}>
              {amountLabel} · {C.paidConfirmInvoice}{' '}
              {paidSummary?.invoiceNumber?.trim() || C.paidConfirmInvoicePending}
            </Text>
            <Pressable
              onPress={() => {
                if (receiptBusy) {
                  return
                }
                if (fulfillment.address.trim() && fulfillment.pincode.trim()) {
                  void onDownloadReceipt()
                } else {
                  onContinueFromPaidConfirm()
                }
              }}
              style={styles.paidLater}
              accessibilityRole="button"
            >
              <Text style={styles.linkText}>{receiptBusy ? C.opening : 'Get your receipt'}</Text>
            </Pressable>
          </View>
        ) : null}

        {flow === 'billing' ? (
          <PostPayFulfillmentForm
            values={fulfillment}
            errors={fulfillmentErrors}
            onChange={setFulfillmentField}
            corporate={isCorporatePlan}
            identity={{
              fullName: name.trim() || displayName || '',
              mobile: normalizeIndianMobile(fulfillment.mobile || mobile || username || ''),
              organizationName: organization.trim() || fulfillment.organizationName,
              workEmail: workEmail.trim() || fulfillment.workEmail,
            }}
          />
        ) : null}

        {flow === 'member' ? (
          <>
            <WelcomeHeader
              justPaid={justPaid}
              expiresLabel={expiresLabel}
              planLabel={planTitle}
              showKit={isCorporatePlan}
            />

            {/* Prominent Invoice & Billing Hero */}
            <StudioCard padded style={styles.heroActionCard}>
              <View style={styles.heroActionCopy}>
                <Text style={styles.heroActionTitle}>Payment Receipt</Text>
                <Text style={styles.heroActionSub}>
                  {paidSummary?.invoiceNumber
                    ? `Receipt #${paidSummary.invoiceNumber}`
                    : 'Download official PDF payment receipt'}
                </Text>
              </View>
              <Button
                label={receiptBusy ? C.opening : C.receipt}
                onPress={() => {
                  if (!receiptBusy) {
                    void onDownloadReceipt()
                  }
                }}
                disabled={receiptBusy}
                fullWidth
              />
              {BACKEND_V2 ? (
                <Button
                  label={emailBusy ? C.opening : C.receiptEmail}
                  variant="secondary"
                  onPress={() => {
                    if (!emailBusy) {
                      void onEmailReceipt()
                    }
                  }}
                  disabled={emailBusy}
                  fullWidth
                />
              ) : null}
            </StudioCard>

            {isCorporatePlan ? (
              <StudioCard padded>
                <Text style={styles.heroActionTitle}>{C.planCorporateGiftTitle}</Text>
                <Text style={styles.heroActionSub}>
                  {claimed ? claimLabel : C.planCorporateGiftLine}
                </Text>
                {!claimed ? (
                  <Button
                    label={C.claimHeadphones}
                    onPress={() => navigation.navigate('HeadphoneClaim')}
                    fullWidth
                    style={styles.claimKitBtn}
                  />
                ) : null}
              </StudioCard>
            ) : null}

            {Platform.OS === 'web' && isPhoneOrTablet && !isInstalled ? (
              <StudioCard>
                <StudioActionRow
                  icon="download-outline"
                  title={C.installApp}
                  onPress={() => void requestInstall()}
                />
              </StudioCard>
            ) : null}

            <Button
              label={C.enterStudio}
              onPress={() => leaveToMainOrBack(navigation)}
              fullWidth
              style={styles.enterBtn}
            />
          </>
        ) : null}

        {flow === 'otp' ? (
          <StudioCard padded>
            <MobileOtpPanel
              initialPhone={mobile}
              initialName={name || displayName || ''}
              allowEditPhone={false}
              allowEditName
              allowSkip={false}
              autoSend={false}
              title=""
              subtitle=""
              notice={error}
              onNameChange={(n) => setName(n)}
              onChangeNumber={() => {
                setError(null)
                setFlow('details')
              }}
              onVerified={async ({ phone, accessToken, name: verifiedName }) => {
                setMobile(phone)
                const resolvedName = verifiedName || name.trim() || displayName || ''
                if (resolvedName) {
                  setName(resolvedName)
                  dispatch(setDisplayName(resolvedName))
                }
                setError(null)
                const supabase = getSupabase()
                if (!supabase) {
                  throw new Error(C.errors.unavailable)
                }
                const installId = await resolveInstallId()
                // Client widget already verified the SMS. Burn the one-shot JWT once
                // on the server, then pay/register with install attestation (empty token).
                await verifyMemberOtpToken(supabase, { phone, accessToken, installId })
                clearPhoneOtpSession()
                dispatch(setVerifiedIdentity({ phone, name: resolvedName || null }))
                await completeJoinPay('', phone)
              }}
            />
          </StudioCard>
        ) : null}

        {flow === 'signIn' && !silentSignIn ? (
          <MobileOtpPanel
            initialPhone={mobile}
            initialName={name || displayName || ''}
            allowEditPhone
            allowEditName={false}
            allowSkip={false}
            requireExistingMember={!verifyMobileMode}
            title=""
            subtitle=""
            notice={error}
            onNameChange={(n) => setName(n)}
            onPhoneChange={(p) => setMobile(p)}
            onNotRegistered={
              verifyMobileMode
                ? undefined
                : (phone) => {
                    setMobile(phone)
                    setError(ProductCopy.otp.notRegistered)
                    setFlow('details')
                  }
            }
            onReuseDeviceVerification={
              verifyMobileMode
                ? undefined
                : (phone) => {
                    void onSignInVerified(phone, '')
                  }
            }
            onVerified={({ phone, accessToken, name: verifiedName }) => {
              const resolvedName = verifiedName || name.trim() || displayName || ''
              if (resolvedName) {
                setName(resolvedName)
                dispatch(setDisplayName(resolvedName))
              }
              if (verifyMobileMode) {
                void onVerifyMobileDone(phone, accessToken)
                return
              }
              void onSignInVerified(phone, accessToken)
            }}
          />
        ) : null}

        {flow === 'signIn' && silentSignIn ? (
          <StudioCard padded>
            <View style={styles.silentSignIn}>
              <Text style={styles.silentSignInTitle}>{C.signingInTitle}</Text>
              <Text style={styles.silentSignInBody}>{C.signingInStatus}</Text>
              <Text style={styles.silentSignInHint}>{C.signingInHint}</Text>
            </View>
          </StudioCard>
        ) : null}

        {flow === 'plan' ? (
          <>
            <StepRail active="plan" />
            <MembershipValueStack />
            <Text style={styles.legalNote}>{C.oneTimeNote}</Text>
            {fieldErrors.plan ? <Text style={styles.error}>{fieldErrors.plan}</Text> : null}
            {!paid && !phoneOtpVerifiedPhone ? (
              <View style={styles.memberCard}>
                <Text style={styles.memberPrompt}>{C.alreadyRegistered}</Text>
                <Button
                  label={C.signIn}
                  onPress={() => setFlow('signIn')}
                  size="md"
                  variant="secondary"
                  style={styles.signInBtn}
                />
              </View>
            ) : null}
          </>
        ) : null}

        {flow === 'details' ? (
          <>
            <StepRail active="details" />
            <View style={styles.orderChip}>
              <Text style={styles.orderChipPlan}>{planTitle}</Text>
              <Text style={styles.orderChipPrice}>₹{price.toLocaleString('en-IN')}</Text>
            </View>

            <FormSection title={C.sectionIdentity}>
              <FormField
                label={C.fields.billingName}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                required
                error={fieldErrors.name}
                helper="Shown on your payment receipt."
              />
              {phoneOtpEnabled ? (
              <FormField
                label={phoneOtpVerifiedPhone || isPro ? C.fields.verifiedMobile : C.fields.mobile}
                value={mobile}
                onChangeText={(t) => setMobile(t.replace(/\D/g, '').slice(0, 10))}
                keyboardType="number-pad"
                maxLength={10}
                readOnly={Boolean(phoneOtpVerifiedPhone) || isPro}
                required={!googleSignedIn}
                error={fieldErrors.mobile}
                helper={
                  googleSignedIn
                    ? undefined
                    : phoneOtpVerifiedPhone || isPro
                    ? C.mobileReadOnlyHint
                    : C.mobileVerifyHint
                }
              />
              ) : null}
            </FormSection>

            {memberType === 'corporate' ? (
              <FormSection title={C.sectionOrganization}>
                {phoneOtpEnabled ? (
                <FormField
                  label={C.fields.organization}
                  value={organization}
                  onChangeText={setOrganization}
                  autoCapitalize="words"
                  required
                  error={fieldErrors.organization}
                />
                ) : null}
                <FormField
                  label={C.fields.workEmail}
                  value={workEmail}
                  onChangeText={setWorkEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  required
                  error={fieldErrors.workEmail}
                />
              </FormSection>
            ) : !phoneOtpEnabled ? null : (
              <>
                <Pressable
                  onPress={() => setShowCompany((v) => !v)}
                  style={styles.linkBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.linkText}>{showCompany ? C.hideCompany : C.showCompany}</Text>
                </Pressable>
                {showCompany ? (
                  <FormField
                    label={C.fields.organizationOptional}
                    value={organization}
                    onChangeText={setOrganization}
                    autoCapitalize="words"
                  />
                ) : null}
              </>
            )}
          </>
        ) : null}
      </StudioFormShell>
      <CheckoutPreparingOverlay
        visible={Boolean(checkoutStatus)}
        status={checkoutStatus ?? undefined}
      />
      <BillingNameSheet
        visible={nameSheet != null}
        initialName={nameDraft}
        busy={nameBusy}
        error={nameError}
        submitLabel={nameSheet === 'email' ? 'Email receipt' : 'Download receipt'}
        onSubmit={(n) => void onSubmitBillingName(n)}
        onClose={() => setNameSheet(null)}
      />
    </Animated.View>
  )
}

function StepRail({ active }: { active: 'plan' | 'details' | 'pay' }): React.ReactElement {
  const steps: Array<{ id: 'plan' | 'details' | 'pay'; label: string }> = [
    { id: 'plan', label: C.steps.plan },
    { id: 'details', label: C.steps.details },
    { id: 'pay', label: C.steps.pay },
  ]
  const activeIndex = steps.findIndex((s) => s.id === active)
  return (
    <View style={styles.stepRail} accessibilityRole="text">
      {steps.map((step, index) => {
        const on = index <= activeIndex
        return (
          <View key={step.id} style={styles.stepItem}>
            <View style={[styles.stepDot, on && styles.stepDotOn]}>
              <Text style={[styles.stepDotText, on && styles.stepDotTextOn]}>{index + 1}</Text>
            </View>
            <Text style={[styles.stepLabel, on && styles.stepLabelOn]}>{step.label}</Text>
            {index < steps.length - 1 ? (
              <View style={[styles.stepLine, index < activeIndex && styles.stepLineOn]} />
            ) : null}
          </View>
        )
      })}
    </View>
  )
}

function WelcomeHeader({
  justPaid,
  expiresLabel,
  planLabel,
  showKit,
}: {
  justPaid: boolean
  expiresLabel: string | null
  planLabel: string
  showKit: boolean
}): React.ReactElement {
  return (
    <View style={styles.welcome}>
      <Text style={styles.welcomeTitle}>{justPaid ? C.welcomeTitle : C.welcomeActiveTitle}</Text>
      <View style={styles.welcomePlanPill}>
        <Text style={styles.welcomePlanText}>{planLabel}</Text>
      </View>
      {expiresLabel ? (
        <Text style={styles.welcomeExpiry}>
          {ProductCopy.profile.membershipExpiry} {expiresLabel}
        </Text>
      ) : null}
      <View style={styles.welcomeBenefits}>
        <Text style={styles.welcomeBenefit}>· {C.benefitLibrary}</Text>
        {showKit ? <Text style={styles.welcomeBenefit}>· {C.benefitHeadphones}</Text> : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  deferredNote: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
    marginBottom: 8,
  },
  deferredLead: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.ink,
    marginBottom: 10,
  },
  deferredKit: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.primary,
  },

  footer: { gap: 8 },
  error: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.danger,
    textAlign: 'center',
  },
  stepRail: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
    paddingHorizontal: 4,
  },
  stepItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PraaniTheme.card,
  },
  stepDotOn: {
    borderColor: PraaniTheme.primary,
    backgroundColor: PraaniTheme.primary,
  },
  stepDotText: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: PraaniTheme.muted,
  },
  stepDotTextOn: { color: '#0B1411' },
  stepLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.muted,
  },
  stepLabelOn: {
    color: PraaniTheme.ink,
    fontFamily: HomeFonts.semiBold,
  },
  stepLine: {
    flex: 1,
    height: 2,
    marginHorizontal: 6,
    backgroundColor: PraaniTheme.border,
    borderRadius: 1,
  },
  stepLineOn: { backgroundColor: PraaniTheme.primary },
  orderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: PraaniTheme.primaryLight,
    borderWidth: 1,
    borderColor: `${PraaniTheme.primary}33`,
  },
  orderChipPlan: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  orderChipPrice: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: PraaniTheme.primary,
    letterSpacing: -0.3,
  },
  paidWrap: { alignItems: 'center', paddingTop: 12, paddingHorizontal: 4 },
  paidArt: { marginBottom: 12 },
  paidTitle: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 32,
    lineHeight: 38,
    color: PraaniTheme.ink,
    textAlign: 'center',
  },
  paidBody: {
    marginTop: 10,
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
    color: PraaniTheme.sub,
    textAlign: 'center',
  },
  paidShip: {
    marginTop: 8,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: PraaniTheme.sub,
    textAlign: 'center',
  },
  paidLater: { minHeight: 48, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  paidReceipt: {
    marginTop: 24,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: PraaniTheme.sub,
    textAlign: 'center',
  },
  confirmBlock: {
    gap: 8,
    paddingVertical: 8,
  },
  confirmAmount: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    lineHeight: 34,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
  },
  confirmMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
  },
  welcome: {
    marginTop: -8,
    marginBottom: 20,
    gap: 10,
  },
  welcomeTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: PraaniTheme.type.title.fontSize,
    lineHeight: PraaniTheme.type.title.lineHeight,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
  },
  welcomePlanPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: PraaniTheme.primaryLight,
  },
  welcomePlanText: {
    fontFamily: HomeFonts.bold,
    fontSize: PraaniTheme.type.caption.fontSize,
    letterSpacing: 0.3,
    color: PraaniTheme.primary,
  },
  welcomeExpiry: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    color: PraaniTheme.sub,
  },
  welcomeBenefits: { gap: 4, marginTop: 4 },
  welcomeBenefit: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    color: PraaniTheme.ink,
    lineHeight: 20,
  },
  enterBtn: { marginTop: PraaniTheme.spacing.lg },
  claimKitBtn: { marginBottom: PraaniTheme.spacing.md },
  claimedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 4,
  },
  claimedLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  claimedValue: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  heroActionCard: {
    marginBottom: 16,
    gap: 14,
  },
  heroActionCopy: {
    flex: 1,
    gap: 2,
  },
  heroActionTitle: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
  heroActionSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    lineHeight: 18,
  },
  claimedBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  claimedBadgeLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  claimedBadgePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: PraaniTheme.primaryLight,
  },
  claimedBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
  linkBtn: { paddingVertical: 10 },
  standardLinkText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    color: PraaniTheme.sub,
    textDecorationLine: 'underline',
  },
  linkText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 14,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#14231D',
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  memberPrompt: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
  signInBtn: {
    minWidth: 96,
  },
  silentSignIn: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 28,
    paddingHorizontal: 12,
  },
  silentSignInTitle: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 22,
    lineHeight: 28,
    color: PraaniTheme.ink,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  silentSignInBody: {
    fontFamily: HomeFonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.sub,
    textAlign: 'center',
  },
  silentSignInHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 18,
    color: PraaniTheme.muted,
    textAlign: 'center',
    marginTop: 4,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    marginTop: 4,
  },
  checkboxHit: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  legalNote: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
    marginTop: 8,
    marginBottom: 16,
  },
  payNote: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 18,
    color: PraaniTheme.sub,
    textAlign: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: PraaniTheme.ink,
    backgroundColor: PraaniTheme.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: {
    backgroundColor: PraaniTheme.primary,
    borderColor: PraaniTheme.primary,
  },
  checkMark: { color: '#0B1411', fontSize: 14, fontFamily: HomeFonts.bold, lineHeight: 16 },
  termsText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
  },
  termsLink: {
    color: PraaniTheme.primary,
    fontFamily: HomeFonts.semiBold,
  },
})
