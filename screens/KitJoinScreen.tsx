import React, { useCallback, useEffect, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { Button } from '../components/ui/Button'
import {
  FormField,
  FormSection,
  formatIndianShippingAddress,
} from '../components/membership/FormPrimitives'
import {
  PostPayFulfillmentForm,
  type PostPayFulfillmentErrors,
  type PostPayFulfillmentValues,
} from '../components/membership/PostPayFulfillmentForm'
import { PlanSelector } from '../components/membership/PlanSelector'
import { StudioActionRow, StudioCard } from '../components/membership/StudioCard'
import { StudioFormShell } from '../components/membership/StudioFormShell'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { ProductCopy } from '../constants/ProductCopy'
import { planFromMemberType, rupeesForPlan } from '../constants/MembershipPricing'
import type { MemberType } from '../constants/MembershipPricing'
import { isIndianStateOrUt } from '../constants/IndianStates'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { useAppSelector } from '../hooks/useAppSelector'
import { useEntitlements } from '../hooks/useEntitlements'
import { usePwaInstall } from '../hooks/usePwaInstall'
import {
  setDisplayName,
  setUsername,
  markDeviceWelcomeComplete,
  setEntitlements,
  markPhoneOtpVerified,
} from '../redux/billingSlice'
import { completeOnboarding } from '../redux/moodSlice'
import { getOrCreateInstallId } from '../services/billing/installId'
import { isValidIndianMobile, normalizeIndianMobile } from '../services/billing/indianPhone'
import {
  checkMemberPhone,
  fetchMemberProfile,
  loginMemberWithOtp,
  registerMember,
  saveBillingDetails,
} from '../services/billing/memberAuth'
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
import {
  fetchOwnHeadphoneClaim,
  startMembershipCheckout,
  submitHeadphoneClaim,
} from '../services/billing/kitCheckout'
import {
  openPaymentReceipt,
  fetchLatestCapturedPayment,
  ensureLatestInvoiceNumber,
  type CapturedPaymentSummary,
} from '../services/billing/paymentReceipt'
import type { MainStackParamList } from '../types'
import { leaveToMainOrBack } from '../utils/navigateToMain'
import { showUserMessage } from '../utils/showUserMessage'
import { toUserFacingError } from '../utils/userFacingError'

const C = ProductCopy.membership

/** Localhost / Expo web only — walk post-Razorpay UI without charging. */
function isLocalPostPayPreview(routeMode?: string): boolean {
  if (routeMode === 'previewPostPay') {
    return true
  }
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return false
  }
  try {
    const host = window.location.hostname
    const local = host === 'localhost' || host === '127.0.0.1'
    if (!local) {
      return false
    }
    const params = new URLSearchParams(window.location.search)
    return params.get('preview') === 'postpay'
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
  const phoneOtpVerifiedPhone = useAppSelector((s) => s.billing?.phoneOtpVerifiedPhone ?? null)
  const phoneOtpSkipped = useAppSelector((s) => s.billing?.phoneOtpSkipped ?? false)
  const { isInstalled, requestInstall } = usePwaInstall()
  const signInMode = route.params?.mode === 'signIn'
  const previewPostPay = isLocalPostPayPreview(route.params?.mode)
  const [busy, setBusy] = useState(false)
  const [receiptBusy, setReceiptBusy] = useState(false)
  const [flow, setFlow] = useState<Flow>(
    previewPostPay ? 'billing' : signInMode ? 'signIn' : 'plan'
  )
  const [name, setName] = useState(previewPostPay ? 'Preview Member' : displayName ?? '')
  const [mobile, setMobile] = useState(previewPostPay ? '9999999999' : username ?? '')
  const [organization, setOrganization] = useState(previewPostPay ? 'Preview Corp' : '')
  const [workEmail, setWorkEmail] = useState('')
  const [memberType, setMemberType] = useState<MemberType | null>(
    previewPostPay ? 'corporate' : null
  )
  const [showCompany, setShowCompany] = useState(previewPostPay)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [paid, setPaid] = useState(previewPostPay || isPro)
  const [claimed, setClaimed] = useState(false)
  const [claimStatus, setClaimStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [justPaid, setJustPaid] = useState(previewPostPay)
  const [paidSummary, setPaidSummary] = useState<CapturedPaymentSummary | null>(null)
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
    if (username) {
      setMobile(username)
    }
  }, [displayName, username, previewPostPay])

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
      amountPaise: 200000,
      plan: 'annual_corporate',
      periodEnd: null,
      paidAt: new Date().toISOString(),
      invoiceNumber: 'PRAANI-2026-000001',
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
    if (profile.username) {
      setMobile(profile.username)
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
    } else if (profile.username) {
      setFulfillment((prev) => ({ ...prev, mobile: profile.username || prev.mobile }))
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
    const payment = await fetchLatestCapturedPayment(supabase)
    const isPaid = Boolean(payment) || isPro
    setPaid(isPaid)
    if (payment) {
      setPaidSummary(payment)
    }
    const planIsCorporate = (profile.memberType || memberType) === 'corporate'
    const hasBilling = planIsCorporate
      ? Boolean(
          (payment?.billingAddress &&
            payment?.billingMobile &&
            payment?.billingEmployeeId &&
            payment?.billingOrganization) ||
            (profile.billingAddress &&
              profile.billingMobile &&
              profile.billingEmployeeId &&
              profile.organizationName)
        )
      : Boolean(
          (payment?.billingAddress && payment?.billingMobile) ||
            (profile.billingAddress && profile.billingMobile)
        )
    if (isPaid) {
      setFlow((current) => {
        // Don't interrupt active OTP / sign-in / first-time confirm.
        if (current === 'otp' || current === 'signIn' || current === 'paidConfirm') {
          return current
        }
        if (!hasBilling) {
          return 'billing'
        }
        return 'member'
      })
    }
    const claim = await fetchOwnHeadphoneClaim(supabase)
    setClaimed(Boolean(claim))
    setClaimStatus(claim?.status ?? null)
    await refreshBillingEntitlements(dispatch)
  }, [dispatch, isPro, previewPostPay, memberType])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const resolveInstallId = async () => installId || (await getOrCreateInstallId())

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
      await openPaymentReceipt(supabase, {
        memberName: name.trim(),
        organizationName: organization.trim(),
      })
      showUserMessage(C.receipt, C.receiptSaved)
    } catch (e) {
      showUserMessage(C.receipt, toUserFacingError(e, C.errors.receiptFailed))
    } finally {
      setReceiptBusy(false)
    }
  }

  const leaveAfterAuth = () => {
    if (signInMode) {
      leaveToMainOrBack(navigation)
    }
  }

  const goBack = () => {
    setError(null)
    setFieldErrors({})
    if (flow === 'signIn') {
      if (signInMode) {
        leaveToMainOrBack(navigation)
        return
      }
      setFlow('details')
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
      // Stay in membership shell — confirmation is required after pay.
      return
    }
    if (flow === 'billing' && justPaid) {
      setFlow('paidConfirm')
      return
    }
    // From onboarding, KitJoin can be the only stack screen —
    // goBack() is a no-op, so fall through to Home.
    leaveToMainOrBack(navigation)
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
    setFlow('paidConfirm')
    await refreshBillingEntitlements(dispatch)
  }

  const validateJoin = (): boolean => {
    const next: FieldErrors = {}
    if (!memberType) {
      next.plan = C.errors.plan
    }
    if (name.trim().length < 2) {
      next.name = C.errors.name
    }
    if (!isValidIndianMobile(mobile)) {
      next.mobile = C.errors.mobile
    }
    if (memberType === 'corporate' && !organization.trim()) {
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
    dispatch(setDisplayName(profile.fullName || name.trim()))
    dispatch(setUsername(profile.username || normalizeIndianMobile(phone)))
    dispatch(markPhoneOtpVerified(normalizeIndianMobile(phone)))
    dispatch(completeOnboarding())
    dispatch(markDeviceWelcomeComplete())
  }

  const onPay = async () => {
    setError(null)
    if (!validateJoin() || !memberType) {
      return
    }
    if (Platform.OS !== 'web') {
      setError(C.payOnWeb)
      return
    }
    const digits = normalizeIndianMobile(mobile)
    const supabase = getSupabase()
    if (!supabase) {
      setError(C.errors.unavailable)
      return
    }

    setBusy(true)
    try {
      await ensureKitAuthSession()
      const check = await checkMemberPhone(supabase, digits)
      const profile = await fetchMemberProfile(supabase)
      const signedInAsPhone =
        Boolean(profile.username) && normalizeIndianMobile(profile.username || '') === digits

      // Redux identity from onboarding OTP or member sign-in on this device.
      const trustedLocalPhone = normalizeIndianMobile(phoneOtpVerifiedPhone || username || '')
      const deviceAlreadyVerified =
        !phoneOtpSkipped && isValidIndianMobile(trustedLocalPhone) && trustedLocalPhone === digits

      const proceedWithoutOtp = async (authProfile: typeof profile) => {
        dispatch(markPhoneOtpVerified(digits))
        setMobile(digits)
        applyAuthProfile(authProfile, digits)
        await refreshBillingEntitlements(dispatch)
        const payment = await fetchLatestCapturedPayment(supabase)
        if (payment) {
          setPaidSummary(payment)
          setPaid(true)
          await refresh()
          const corporate = (authProfile.memberType || memberType) === 'corporate'
          const hasBilling = corporate
            ? Boolean(payment.billingAddress && payment.billingMobile && payment.billingEmployeeId)
            : Boolean(payment.billingAddress && payment.billingMobile)
          setFlow(hasBilling ? 'member' : 'billing')
          return
        }
        const type = authProfile.memberType || memberType
        if (!type) {
          throw new Error(C.errors.plan)
        }
        await startMembershipCheckout(supabase, type)
        await enterPaidConfirm(supabase)
      }

      // Active Supabase session is already this member — never re-OTP.
      if (check.exists && signedInAsPhone) {
        await proceedWithoutOtp(profile)
        return
      }

      // Signed-in / onboarding-verified on this device (Redux), even if `me` briefly lags.
      if (check.exists && deviceAlreadyVerified) {
        let authProfile = profile
        if (!signedInAsPhone) {
          // Re-bind session using install trust (no second SMS).
          authProfile = await loginMemberWithOtp(supabase, {
            phone: digits,
            accessToken: '',
            installId: await resolveInstallId(),
          })
        }
        await proceedWithoutOtp(authProfile)
        return
      }

      const session = getPhoneOtpSession()
      if (deviceAlreadyVerified || (session && phoneOtpSessionMatches(digits))) {
        setBusy(false)
        await completeJoinPay(session?.accessToken ?? '', digits)
        return
      }

      // No prior mobile verification on this device — OTP required before pay.
      setFlow('otp')
    } catch (e) {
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
      dispatch(markPhoneOtpVerified(phone))
      await ensureKitAuthSession()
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
          // Returning paid member: hub if billing done, else activation — never skip.
          const corporate = (profile.memberType || memberType) === 'corporate'
          const hasBilling = corporate
            ? Boolean(payment.billingAddress && payment.billingMobile && payment.billingEmployeeId)
            : Boolean(payment.billingAddress && payment.billingMobile)
          setFlow(hasBilling ? 'member' : 'billing')
          if (signInMode && hasBilling) {
            leaveAfterAuth()
          }
        } else {
          const type = profile.memberType || memberType
          if (!type) {
            throw new Error(C.errors.plan)
          }
          await startMembershipCheckout(supabase, type)
          await enterPaidConfirm(supabase)
        }
        return
      }
      const profile = await registerMember(supabase, {
        fullName: name.trim(),
        phone,
        organizationName: organization.trim() || undefined,
        memberType: memberType!,
        workEmail: memberType === 'corporate' ? workEmail.trim() : undefined,
        installId: await resolveInstallId(),
        accessToken,
      })
      clearPhoneOtpSession()
      applyAuthProfile(profile, phone)
      await startMembershipCheckout(supabase, memberType!)
      await enterPaidConfirm(supabase)
    } catch (e) {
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
      } else if (lower.includes('confirming') || lower.includes('bank')) {
        const msg = toUserFacingError(e, C.errors.paymentConfirming)
        setError(msg)
        showUserMessage('Payment', msg)
      } else {
        const msg = toUserFacingError(e, C.errors.paymentFailed)
        setError(msg)
        showUserMessage('Payment', msg)
      }
    } finally {
      setBusy(false)
    }
  }

  const onSignInVerified = async (phone: string, accessToken: string) => {
    setBusy(true)
    setError(null)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const profile = await loginMemberWithOtp(supabase, {
        phone,
        accessToken,
        installId: await resolveInstallId(),
      })
      clearPhoneOtpSession()
      setMobile(phone)
      applyAuthProfile(profile, phone)
      await refreshBillingEntitlements(dispatch)
      const payment = await fetchLatestCapturedPayment(supabase)
      if (!payment) {
        // Unpaid returning member — continue checkout in join shell.
        if (profile.memberType) {
          setMemberType(profile.memberType)
        }
        if (profile.fullName) {
          setName(profile.fullName)
        }
        setFlow('details')
        setPaid(false)
        return
      }
      setPaid(true)
      setPaidSummary(payment)
      const corporate = (profile.memberType || memberType) === 'corporate'
      const hasBilling = corporate
        ? Boolean(payment.billingAddress && payment.billingMobile && payment.billingEmployeeId)
        : Boolean(payment.billingAddress && payment.billingMobile)
      if (!hasBilling) {
        seedFulfillmentFromJoin()
        setFlow('billing')
        return
      }
      setFlow('member')
      if (signInMode) {
        leaveAfterAuth()
      }
    } catch (e) {
      setError(toUserFacingError(e, 'Sign in failed'))
    } finally {
      setBusy(false)
    }
  }

  const onContinueFromPaidConfirm = () => {
    seedFulfillmentFromJoin()
    setFlow('billing')
  }

  const onSaveBilling = async () => {
    setError(null)
    const next: PostPayFulfillmentErrors = {}
    if (isCorporatePlan) {
      if (fulfillment.organizationName.trim().length < 2) {
        next.organizationName = C.errors.organization
      }
      const emailErr = validateOrganizationEmail(fulfillment.workEmail)
      if (emailErr) {
        next.workEmail =
          emailErr === ProductCopy.shipping.errors.organizationEmailRequired
            ? C.errors.workEmail
            : C.errors.workEmailInvalid
      }
      if (fulfillment.employeeId.trim().length < 2) {
        next.employeeId = C.errors.employeeId
      }
    }
    if (!isValidIndianMobile(fulfillment.mobile)) {
      next.mobile = C.errors.mobile
    }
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
    if (isCorporatePlan && !fulfillment.shipSame) {
      if (fulfillment.shipName.trim().length < 2) {
        next.shipName = C.errors.name
      }
      if (fulfillment.shipAddress.trim().length < 8) {
        next.shipAddress = C.errors.address
      }
      if (fulfillment.shipCity.trim().length < 2) {
        next.shipCity = C.errors.city
      }
      if (!isIndianStateOrUt(fulfillment.shipState)) {
        next.shipState = C.errors.state
      }
      if (!/^\d{6}$/.test(fulfillment.shipPincode.trim())) {
        next.shipPincode = C.errors.pincode
      }
      if (!isValidIndianMobile(fulfillment.shipMobile)) {
        next.shipMobile = C.errors.mobile
      }
    }
    setFulfillmentErrors(next)
    if (Object.keys(next).length > 0) {
      return
    }

    const shipParts = fulfillment.shipSame
      ? {
          street: fulfillment.address.trim(),
          line2: fulfillment.addressLine2.trim(),
          city: fulfillment.city.trim(),
          state: fulfillment.state.trim(),
          pin: fulfillment.pincode.trim(),
        }
      : {
          street: fulfillment.shipAddress.trim(),
          line2: fulfillment.shipAddressLine2.trim(),
          city: fulfillment.shipCity.trim(),
          state: fulfillment.shipState.trim(),
          pin: fulfillment.shipPincode.trim(),
        }
    const branchAddress = formatIndianShippingAddress(shipParts)
    const shipMobile = fulfillment.shipSame
      ? fulfillment.mobile.trim()
      : fulfillment.shipMobile.trim()
    const shipName = fulfillment.shipSame
      ? name.trim() || fulfillment.shipName.trim() || 'Member'
      : fulfillment.shipName.trim()

    if (previewPostPay) {
      setOrganization(fulfillment.organizationName.trim())
      setWorkEmail(fulfillment.workEmail.trim())
      if (isCorporatePlan) {
        setClaimed(true)
        setClaimStatus('pending')
      }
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
        organizationName: fulfillment.organizationName.trim() || undefined,
        billingAddress: fulfillment.address.trim(),
        billingAddressLine2: fulfillment.addressLine2.trim(),
        billingCity: fulfillment.city.trim(),
        billingState: fulfillment.state.trim(),
        billingPincode: fulfillment.pincode.trim(),
        billingMobile: fulfillment.mobile.trim(),
        billingEmployeeId: fulfillment.employeeId.trim() || undefined,
        workEmail: fulfillment.workEmail.trim() || undefined,
      })
      setOrganization(saved.organizationName)
      setWorkEmail(saved.workEmail || fulfillment.workEmail.trim())

      if (isCorporatePlan) {
        try {
          await submitHeadphoneClaim(supabase, {
            fullName: shipName,
            organizationEmail: fulfillment.workEmail.trim(),
            ecNo: fulfillment.employeeId.trim(),
            branchAddress,
            mobile: shipMobile,
          })
          setClaimed(true)
          setClaimStatus('pending')
        } catch (claimErr) {
          // Billing saved — still continue; claim can be retried from Profile.
          console.warn('[post-pay] headphone claim', claimErr)
          showUserMessage(C.claimHeadphones, C.billingClaimPending)
        }
      }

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
      ? C.signInTitle
      : flow === 'plan'
      ? C.headline
      : flow === 'details'
      ? C.detailsHeadline
      : flow === 'paidConfirm'
      ? C.paidConfirmTitle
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
      ? ProductCopy.otp.title
      : flow === 'plan'
      ? C.subhead
      : flow === 'details'
      ? isCorporatePlan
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
    setFlow('details')
  }

  const footerAction = () => {
    if (busy) {
      return
    }
    if (flow === 'plan') {
      onNextFromPlan()
    } else if (flow === 'details') {
      void onPay()
    } else if (flow === 'paidConfirm') {
      onContinueFromPaidConfirm()
    } else if (flow === 'billing') {
      void onSaveBilling()
    }
  }

  const footerLabel = (() => {
    if (busy) {
      return C.processing
    }
    if (flow === 'plan') {
      return C.next
    }
    if (flow === 'details') {
      return `${C.pay} · ₹${price.toLocaleString('en-IN')}`
    }
    if (flow === 'paidConfirm') {
      return C.paidConfirmContinue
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

  const payDisabled = flow === 'details' && !acceptedTerms
  const planDisabled = flow === 'plan' && !memberType

  const amountLabel = paidSummary
    ? `₹${Math.round(paidSummary.amountPaise / 100).toLocaleString('en-IN')}`
    : `₹${price.toLocaleString('en-IN')}`

  return (
    <StudioFormShell
      title={title}
      subtitle={subtitle}
      onBack={goBack}
      keyboardAvoid
      footer={
        flow !== 'member' && flow !== 'otp' && flow !== 'signIn' ? (
          <View style={styles.footer}>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            {fieldErrors.terms ? <Text style={styles.error}>{fieldErrors.terms}</Text> : null}
            <Button
              label={footerLabel}
              onPress={footerAction}
              fullWidth
              loading={busy}
              disabled={payDisabled || planDisabled}
            />
            {flow === 'billing' && !justPaid && !previewPostPay ? (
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
        <StudioCard>
          <View style={styles.confirmBlock}>
            <Text style={styles.confirmAmount}>{amountLabel}</Text>
            <Text style={styles.confirmMeta}>
              {C.paidConfirmInvoice}:{' '}
              {paidSummary?.invoiceNumber?.trim() || C.paidConfirmInvoicePending}
            </Text>
            {paidSummary?.razorpayPaymentId ? (
              <Text style={styles.confirmMeta}>
                {C.paidConfirmPaymentId}: {paidSummary.razorpayPaymentId}
              </Text>
            ) : null}
          </View>
        </StudioCard>
      ) : null}

      {flow === 'billing' ? (
        <PostPayFulfillmentForm
          values={fulfillment}
          errors={fulfillmentErrors}
          onChange={setFulfillmentField}
          corporate={isCorporatePlan}
        />
      ) : null}

      {flow === 'member' ? (
        <>
          <WelcomeHeader justPaid={justPaid} expiresLabel={expiresLabel} planLabel={planTitle} />
          <StudioCard>
            <StudioActionRow
              icon="download-outline"
              title={receiptBusy ? C.opening : C.receipt}
              onPress={() => {
                if (!receiptBusy) {
                  void onDownloadReceipt()
                }
              }}
              disabled={receiptBusy}
            />
            {isCorporatePlan ? (
              claimed ? (
                <View style={styles.claimedRow}>
                  <Text style={styles.claimedLabel}>{C.welcomeGift}</Text>
                  <Text style={styles.claimedValue}>{claimLabel}</Text>
                </View>
              ) : (
                <StudioActionRow
                  icon="headset-outline"
                  title={C.claimHeadphones}
                  onPress={() => navigation.navigate('HeadphoneClaim')}
                />
              )
            ) : null}
            {Platform.OS === 'web' && !isInstalled ? (
              <StudioActionRow
                icon="download-outline"
                title={C.installApp}
                onPress={() => void requestInstall()}
              />
            ) : null}
          </StudioCard>
          <Button
            label={C.enterStudio}
            onPress={() => leaveToMainOrBack(navigation)}
            fullWidth
            style={styles.enterBtn}
          />
        </>
      ) : null}

      {flow === 'otp' ? (
        <StudioCard>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <MobileOtpPanel
            initialPhone={mobile}
            allowEditPhone={false}
            allowSkip={false}
            title=""
            subtitle=""
            onVerified={({ phone, accessToken }) => {
              setMobile(phone)
              dispatch(markPhoneOtpVerified(phone))
              setError(null)
              return completeJoinPay(accessToken, phone)
            }}
          />
        </StudioCard>
      ) : null}

      {flow === 'signIn' ? (
        <StudioCard>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <MobileOtpPanel
            initialPhone={mobile}
            allowEditPhone
            allowSkip={false}
            requireExistingMember
            title=""
            subtitle=""
            onNotRegistered={(phone) => {
              setMobile(phone)
              setError(ProductCopy.otp.notRegistered)
              setFlow('details')
            }}
            onVerified={({ phone, accessToken }) => {
              void onSignInVerified(phone, accessToken)
            }}
          />
        </StudioCard>
      ) : null}

      {flow === 'plan' ? (
        <>
          <StepRail active="plan" />
          <PlanSelector value={memberType} onChange={setMemberType} />
          <Text style={styles.legalNote}>{C.oneTimeNote}</Text>
          {fieldErrors.plan ? <Text style={styles.error}>{fieldErrors.plan}</Text> : null}
          {!paid ? (
            <View style={styles.memberRow}>
              <Text style={styles.memberPrompt}>{C.alreadyRegistered}</Text>
              <Button
                label={C.signIn}
                onPress={() => setFlow('signIn')}
                size="md"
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
              label={C.fields.name}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              required
              error={fieldErrors.name}
            />
            <FormField
              label={C.fields.mobile}
              value={mobile}
              onChangeText={(t) => setMobile(t.replace(/\D/g, '').slice(0, 10))}
              keyboardType="number-pad"
              maxLength={10}
              readOnly={Boolean(username || phoneOtpVerifiedPhone)}
              required
              error={fieldErrors.mobile}
              helper={username || phoneOtpVerifiedPhone ? C.mobileReadOnlyHint : C.mobileVerifyHint}
            />
          </FormSection>

          {memberType === 'corporate' ? (
            <FormSection title={C.sectionOrganization}>
              <FormField
                label={C.fields.organization}
                value={organization}
                onChangeText={setOrganization}
                autoCapitalize="words"
                required
                error={fieldErrors.organization}
              />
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
          ) : (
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

          <View style={styles.termsRow}>
            <Pressable
              onPress={() => {
                setAcceptedTerms((v) => !v)
                setFieldErrors((prev) => ({ ...prev, terms: undefined }))
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: acceptedTerms }}
              accessibilityLabel={C.acceptTerms}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 8 }}
              style={styles.checkboxHit}
            >
              <View style={[styles.checkbox, acceptedTerms && styles.checkboxOn]}>
                {acceptedTerms ? <Text style={styles.checkMark}>✓</Text> : null}
              </View>
            </Pressable>
            <Text style={styles.termsText}>
              {C.acceptTerms}{' '}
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
              {' · '}
              <Text
                style={styles.termsLink}
                onPress={() => navigation.navigate('LegalDocument', { doc: 'refund' })}
              >
                {C.refundLink}
              </Text>
            </Text>
          </View>
        </>
      ) : null}
    </StudioFormShell>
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
}: {
  justPaid: boolean
  expiresLabel: string | null
  planLabel: string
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
        <Text style={styles.welcomeBenefit}>· {C.benefitOffline}</Text>
        <Text style={styles.welcomeBenefit}>· {C.benefitHeadphones}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  footer: { gap: 8 },
  error: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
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
  stepDotTextOn: { color: '#fff' },
  stepLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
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
  linkBtn: { paddingVertical: 10 },
  linkText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
    paddingVertical: 4,
  },
  memberPrompt: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.primary,
  },
  signInBtn: {
    minWidth: 112,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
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
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.sub,
    marginTop: -8,
    marginBottom: 10,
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
  checkMark: { color: '#fff', fontSize: 14, fontFamily: HomeFonts.bold, lineHeight: 16 },
  termsText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
    paddingTop: 12,
  },
  termsLink: {
    color: PraaniTheme.primary,
    fontFamily: HomeFonts.semiBold,
  },
})
