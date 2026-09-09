import React, { useCallback, useEffect, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { Button } from '../components/ui/Button'
import { FormField, FormSection } from '../components/membership/FormPrimitives'
import { DobPicker } from '../components/membership/FormSelect'
import { PlanSelector } from '../components/membership/PlanSelector'
import { StudioActionRow, StudioCard } from '../components/membership/StudioCard'
import { StudioFormShell } from '../components/membership/StudioFormShell'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { ProductCopy } from '../constants/ProductCopy'
import { planFromMemberType, rupeesForPlan } from '../constants/MembershipPricing'
import type { MemberType } from '../constants/MembershipPricing'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { useEntitlements } from '../hooks/useEntitlements'
import { usePwaInstall } from '../hooks/usePwaInstall'
import { setDisplayName, setUsername } from '../redux/billingSlice'
import { getOrCreateInstallId } from '../services/billing/installId'
import {
  isValidDob,
  isValidIndianMobile,
  normalizeIndianMobile,
} from '../services/billing/indianPhone'
import { isValidPin } from '../services/billing/memberUsername'
import {
  changeMemberPin,
  checkMemberPhone,
  fetchMemberProfile,
  registerMember,
  resetMemberPin,
  saveBillingDetails,
  setMemberPinWhileLoggedIn,
  submitPinSupportRequest,
  unlockMember,
} from '../services/billing/memberAuth'
import { validateOrganizationEmail } from '../services/billing/organizationEmail'
import {
  ensureKitAuthSession,
  refreshBillingEntitlements,
} from '../services/billing/runBillingSync'
import { getSupabase } from '../services/billing/supabase'
import { fetchOwnHeadphoneClaim, startMembershipCheckout } from '../services/billing/kitCheckout'
import { openPaymentReceipt, fetchLatestCapturedPayment } from '../services/billing/paymentReceipt'
import type { MainStackParamList } from '../types'
import { leaveToMainOrBack } from '../utils/navigateToMain'
import { showUserMessage } from '../utils/showUserMessage'
import { toUserFacingError } from '../utils/userFacingError'

const C = ProductCopy.membership

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'KitJoin'>
  route: RouteProp<MainStackParamList, 'KitJoin'>
}

type Flow = 'join' | 'unlock' | 'reset' | 'change' | 'support' | 'setPin' | 'billing' | 'member'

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
  const { isInstalled, requestInstall } = usePwaInstall()
  const signInMode = route.params?.mode === 'signIn'
  const changePinMode = route.params?.mode === 'changePin'
  const [busy, setBusy] = useState(false)
  const [receiptBusy, setReceiptBusy] = useState(false)
  const [flow, setFlow] = useState<Flow>(changePinMode ? 'change' : signInMode ? 'unlock' : 'join')
  const [name, setName] = useState(displayName ?? '')
  const [mobile, setMobile] = useState(username ?? '')
  const [organization, setOrganization] = useState('')
  const [billingAddress, setBillingAddress] = useState('')
  const [billingMobile, setBillingMobile] = useState('')
  const [billingEmployeeId, setBillingEmployeeId] = useState('')
  const [workEmail, setWorkEmail] = useState('')
  const [memberType, setMemberType] = useState<MemberType | null>('corporate')
  const [showCompany, setShowCompany] = useState(false)
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [dob, setDob] = useState('')
  const [newPin, setNewPin] = useState('')
  const [supportNote, setSupportNote] = useState('')
  const [supportEmail, setSupportEmail] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [paid, setPaid] = useState(isPro)
  const [hasPin, setHasPin] = useState(false)
  const [hasBillingDetails, setHasBillingDetails] = useState(false)
  const [claimed, setClaimed] = useState(false)
  const [claimStatus, setClaimStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [justPaid, setJustPaid] = useState(false)

  const plan = planFromMemberType(memberType)
  const price = rupeesForPlan(plan)

  const refresh = useCallback(async () => {
    try {
      await ensureKitAuthSession()
    } catch {
      /* unlock / register creates session */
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
    }
    if (profile.billingAddress) {
      setBillingAddress(profile.billingAddress)
    }
    if (profile.billingMobile) {
      setBillingMobile(profile.billingMobile)
    } else if (profile.username) {
      setBillingMobile(profile.username)
    }
    if (profile.billingEmployeeId) {
      setBillingEmployeeId(profile.billingEmployeeId)
    }
    if (profile.workEmail) {
      setWorkEmail(profile.workEmail)
    }
    if (profile.memberType) {
      setMemberType(profile.memberType)
    }
    const payment = await fetchLatestCapturedPayment(supabase)
    const isPaid = Boolean(payment) || isPro
    setPaid(isPaid)
    const pinReady = Boolean(profile.hasPin)
    setHasPin(pinReady)
    const hasBilling = Boolean(
      (payment?.billingAddress &&
        payment?.billingMobile &&
        payment?.billingEmployeeId &&
        payment?.billingOrganization) ||
        (profile.billingAddress &&
          profile.billingMobile &&
          profile.billingEmployeeId &&
          profile.organizationName)
    )
    setHasBillingDetails(hasBilling)
    if (isPaid) {
      setFlow((current) => {
        if (
          changePinMode &&
          (current === 'change' ||
            current === 'reset' ||
            current === 'support' ||
            current === 'unlock')
        ) {
          return current
        }
        if (current === 'support') {
          return current
        }
        if (!hasBilling) {
          return 'billing'
        }
        return pinReady ? 'member' : 'setPin'
      })
    }
    const claim = await fetchOwnHeadphoneClaim(supabase)
    setClaimed(Boolean(claim))
    setClaimStatus(claim?.status ?? null)
    await refreshBillingEntitlements(dispatch)
  }, [changePinMode, dispatch, isPro])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const resolveInstallId = async () => installId || (await getOrCreateInstallId())

  const onDownloadReceipt = async () => {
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
    if (signInMode || changePinMode) {
      leaveToMainOrBack(navigation)
    }
  }

  const goBack = () => {
    setError(null)
    setFieldErrors({})
    if (
      (signInMode || changePinMode) &&
      (flow === 'unlock' || flow === 'reset' || flow === 'change' || flow === 'support')
    ) {
      leaveToMainOrBack(navigation)
      return
    }
    if (flow === 'setPin') {
      // PIN is required after pay — back leaves membership, does not skip set-pin.
      leaveToMainOrBack(navigation)
      return
    }
    if (flow === 'unlock' || flow === 'reset' || flow === 'change' || flow === 'support') {
      setFlow('join')
      return
    }
    // From onboarding, KitJoin can be the only stack screen —
    // goBack() is a no-op, so fall through to Home.
    leaveToMainOrBack(navigation)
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

  const onPay = async () => {
    setError(null)
    if (!validateJoin() || !memberType) {
      return
    }
    if (Platform.OS !== 'web') {
      setError(C.payOnWeb)
      return
    }
    setBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const check = await checkMemberPhone(supabase, mobile)
      if (check.exists && check.hasPin) {
        setError(C.errors.alreadyRegistered)
        setFlow('unlock')
        setBusy(false)
        return
      }
      if (check.exists && !check.hasPin) {
        setError(C.errors.alreadyRegisteredNoPin)
        setFlow('support')
        setBusy(false)
        return
      }
      const profile = await registerMember(supabase, {
        fullName: name.trim(),
        phone: mobile,
        organizationName: organization.trim() || undefined,
        memberType,
        workEmail: memberType === 'corporate' ? workEmail.trim() : undefined,
        installId: await resolveInstallId(),
      })
      dispatch(setDisplayName(profile.fullName || name.trim()))
      dispatch(setUsername(profile.username || normalizeIndianMobile(mobile)))
      await startMembershipCheckout(supabase, memberType)
      setPaid(true)
      setJustPaid(true)
      setFlow('billing')
      await refreshBillingEntitlements(dispatch)
    } catch (e) {
      const raw = e instanceof Error ? e.message : ''
      if (raw.toLowerCase().includes('already registered')) {
        setError(
          raw.toLowerCase().includes('support')
            ? C.errors.alreadyRegisteredNoPin
            : C.errors.alreadyRegistered
        )
        setFlow(raw.toLowerCase().includes('support') ? 'support' : 'unlock')
        showUserMessage('Membership', C.errors.alreadyRegistered)
      } else {
        const msg = toUserFacingError(e, C.errors.paymentFailed)
        setError(msg)
        showUserMessage('Payment', msg)
      }
    } finally {
      setBusy(false)
    }
  }

  const onUnlock = async () => {
    setError(null)
    if (!isValidIndianMobile(mobile) || !isValidPin(pin)) {
      setError(C.errors.pin)
      return
    }
    setBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const profile = await unlockMember(supabase, {
        phone: mobile,
        pin,
        installId: await resolveInstallId(),
      })
      dispatch(setDisplayName(profile.fullName))
      dispatch(setUsername(profile.username || normalizeIndianMobile(mobile)))
      setPin('')
      setHasPin(true)
      await refresh()
      leaveAfterAuth()
    } catch (e) {
      setError(toUserFacingError(e, 'Unlock failed'))
    } finally {
      setBusy(false)
    }
  }

  const onResetPin = async () => {
    setError(null)
    if (!isValidIndianMobile(mobile)) {
      setError(C.errors.mobile)
      return
    }
    if (!isValidDob(dob)) {
      setError(C.errors.dob)
      return
    }
    if (!isValidPin(newPin)) {
      setError(C.errors.pin)
      return
    }
    setBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const profile = await resetMemberPin(supabase, { phone: mobile, dob, newPin })
      dispatch(setUsername(profile.username || normalizeIndianMobile(mobile)))
      setPin('')
      setDob('')
      setNewPin('')
      setHasPin(true)
      showUserMessage(C.resetTitle, C.resetSuccess)
      await refresh()
      leaveAfterAuth()
    } catch (e) {
      setError(toUserFacingError(e, 'Reset failed'))
    } finally {
      setBusy(false)
    }
  }

  const onChangePin = async () => {
    setError(null)
    if (!isValidIndianMobile(mobile)) {
      setError(C.errors.mobile)
      return
    }
    if (!isValidPin(pin)) {
      setError(C.errors.pin)
      return
    }
    if (!isValidPin(newPin)) {
      setError(C.errors.pin)
      return
    }
    setBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const profile = await changeMemberPin(supabase, {
        phone: mobile,
        currentPin: pin,
        newPin,
      })
      dispatch(setUsername(profile.username || normalizeIndianMobile(mobile)))
      setPin('')
      setNewPin('')
      setHasPin(true)
      showUserMessage(C.changePinTitle, C.resetSuccess)
      await refresh()
      leaveAfterAuth()
    } catch (e) {
      setError(toUserFacingError(e, 'Could not change PIN'))
    } finally {
      setBusy(false)
    }
  }

  const onSetPin = async () => {
    setError(null)
    if (!isValidPin(pin)) {
      setError(C.errors.pin)
      return
    }
    if (pin !== confirmPin) {
      setError(C.errors.confirmPin)
      return
    }
    if (!isValidDob(dob)) {
      setError(C.errors.dob)
      return
    }
    setBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      await setMemberPinWhileLoggedIn(supabase, { pin, dob })
      setHasPin(true)
      setPin('')
      setConfirmPin('')
      setDob('')
      showUserMessage(C.setPinTitle, C.resetSuccess)
      setFlow(hasBillingDetails ? 'member' : 'billing')
      await refreshBillingEntitlements(dispatch)
    } catch (e) {
      setError(toUserFacingError(e, 'Could not save PIN'))
    } finally {
      setBusy(false)
    }
  }

  const onSupport = async () => {
    setError(null)
    if (name.trim().length < 2 || !isValidIndianMobile(mobile)) {
      setError(C.errors.name)
      return
    }
    setBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      await submitPinSupportRequest(supabase, {
        fullName: name.trim(),
        phone: mobile,
        organizationName: organization.trim(),
        organizationEmail: supportEmail.trim(),
        note: supportNote.trim(),
      })
      showUserMessage(C.supportTitle, C.supportSent)
      setFlow('join')
      setSupportNote('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setBusy(false)
    }
  }

  const onSaveBilling = async () => {
    setError(null)
    const next: FieldErrors = {}
    if (organization.trim().length < 2) {
      next.organization = C.errors.organization
    }
    if (billingEmployeeId.trim().length < 2) {
      next.billingEmployeeId = C.errors.employeeId
    }
    if (billingAddress.trim().length < 8) {
      next.billingAddress = C.errors.address
    }
    if (!isValidIndianMobile(billingMobile)) {
      next.billingMobile = C.errors.mobile
    }
    setFieldErrors(next)
    if (Object.keys(next).length > 0) {
      return
    }
    setBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const saved = await saveBillingDetails(supabase, {
        organizationName: organization.trim(),
        billingAddress: billingAddress.trim(),
        billingMobile: billingMobile.trim(),
        billingEmployeeId: billingEmployeeId.trim(),
      })
      setOrganization(saved.organizationName)
      setBillingAddress(saved.billingAddress)
      setBillingMobile(saved.billingMobile)
      setBillingEmployeeId(saved.billingEmployeeId)
      setHasBillingDetails(true)
      setFlow(hasPin ? 'member' : 'setPin')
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
    flow === 'unlock'
      ? signInMode
        ? C.signInTitle
        : C.unlockTitle
      : flow === 'reset'
      ? C.resetTitle
      : flow === 'change'
      ? C.changePinTitle
      : flow === 'support'
      ? C.supportTitle
      : flow === 'setPin'
      ? C.setPinTitle
      : flow === 'billing'
      ? C.billingTitle
      : flow === 'member'
      ? C.memberActive
      : C.title

  const subtitle =
    flow === 'unlock'
      ? signInMode
        ? C.signInSubtitle
        : C.unlockSubtitle
      : flow === 'setPin'
      ? C.setPinSubtitle
      : flow === 'join'
      ? C.subhead
      : flow === 'billing'
      ? C.billingSubtitle
      : undefined

  const footerAction = () => {
    if (busy) {
      return
    }
    if (flow === 'join') {
      void onPay()
    } else if (flow === 'unlock') {
      void onUnlock()
    } else if (flow === 'reset') {
      void onResetPin()
    } else if (flow === 'change') {
      void onChangePin()
    } else if (flow === 'setPin') {
      void onSetPin()
    } else if (flow === 'support') {
      void onSupport()
    } else if (flow === 'billing') {
      void onSaveBilling()
    }
  }

  const footerLabel = (() => {
    if (busy) {
      return C.processing
    }
    if (flow === 'join') {
      return `${C.pay} · ₹${price.toLocaleString('en-IN')}`
    }
    if (flow === 'unlock') {
      return signInMode ? C.signIn : C.unlock
    }
    if (flow === 'reset' || flow === 'change') {
      return C.savePin
    }
    if (flow === 'setPin') {
      return C.setPinCta
    }
    if (flow === 'support') {
      return C.supportSubmit
    }
    if (flow === 'billing') {
      return C.billingSave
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

  const payDisabled = flow === 'join' && !acceptedTerms

  return (
    <StudioFormShell
      title={title}
      subtitle={subtitle}
      onBack={goBack}
      keyboardAvoid
      footer={
        flow !== 'member' ? (
          <View style={styles.footer}>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            {fieldErrors.terms ? <Text style={styles.error}>{fieldErrors.terms}</Text> : null}
            <Button
              label={footerLabel}
              onPress={footerAction}
              fullWidth
              loading={busy}
              disabled={payDisabled}
            />
            {flow === 'billing' ? (
              <Pressable
                onPress={() => {
                  setFieldErrors({})
                  setFlow(hasPin ? 'member' : 'setPin')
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
      {flow === 'billing' ? (
        <FormSection title={C.sectionDetails}>
          <FormField
            label={C.fields.organizationName}
            value={organization}
            onChangeText={setOrganization}
            autoCapitalize="words"
            required
            error={fieldErrors.organization}
          />
          <FormField
            label={C.fields.employeeId}
            value={billingEmployeeId}
            onChangeText={setBillingEmployeeId}
            autoCapitalize="characters"
            required
            error={fieldErrors.billingEmployeeId}
          />
          <FormField
            label={C.fields.address}
            value={billingAddress}
            onChangeText={setBillingAddress}
            autoCapitalize="words"
            required
            error={fieldErrors.billingAddress}
          />
          <FormField
            label={C.fields.mobile}
            value={billingMobile}
            onChangeText={(t) => setBillingMobile(t.replace(/\D/g, '').slice(0, 10))}
            keyboardType="number-pad"
            maxLength={10}
            autoCapitalize="none"
            required
            error={fieldErrors.billingMobile}
          />
        </FormSection>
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
            {claimed ? (
              <View style={styles.claimedRow}>
                <Text style={styles.claimedLabel}>{C.headphones}</Text>
                <Text style={styles.claimedValue}>{claimLabel}</Text>
              </View>
            ) : (
              <StudioActionRow
                icon="headset-outline"
                title={C.claimHeadphones}
                onPress={() => {
                  if (!hasPin) {
                    setError(C.setPinRequired)
                    setFlow('setPin')
                    return
                  }
                  navigation.navigate('HeadphoneClaim')
                }}
              />
            )}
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

      {flow === 'setPin' ? (
        <FormSection>
          <FormField
            label={C.fields.pin}
            value={pin}
            onChangeText={(t) => setPin(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            secureTextEntry
            autoCapitalize="none"
          />
          <FormField
            label={C.fields.confirmPin}
            value={confirmPin}
            onChangeText={(t) => setConfirmPin(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            secureTextEntry
            autoCapitalize="none"
          />
          <DobPicker label={C.fields.dob} value={dob} onChange={setDob} />
        </FormSection>
      ) : null}

      {flow === 'join' ? (
        <>
          <Text style={styles.headline}>{C.headline}</Text>
          <PlanSelector value={memberType} onChange={setMemberType} />
          <Text style={styles.legalNote}>{C.oneTimeNote}</Text>
          {fieldErrors.plan ? <Text style={styles.error}>{fieldErrors.plan}</Text> : null}

          <FormSection title={C.sectionDetails}>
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
              readOnly={Boolean(username)}
              required
              error={fieldErrors.mobile}
              helper={username ? C.mobileReadOnlyHint : null}
            />
            {memberType === 'corporate' ? (
              <>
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
              </>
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
          </FormSection>

          <View style={styles.termsRow}>
            <Pressable
              onPress={() => {
                setAcceptedTerms((v) => !v)
                setFieldErrors((prev) => ({ ...prev, terms: undefined }))
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: acceptedTerms }}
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

          {!paid ? (
            <View style={styles.memberRow}>
              <Text style={styles.memberPrompt}>{C.alreadyRegistered}</Text>
              <Button
                label={C.signIn}
                onPress={() => setFlow('unlock')}
                size="md"
                style={styles.signInBtn}
              />
            </View>
          ) : null}
        </>
      ) : null}

      {flow === 'unlock' ? (
        <FormSection>
          <FormField
            label={C.fields.mobile}
            value={mobile}
            onChangeText={(t) => setMobile(t.replace(/\D/g, '').slice(0, 10))}
            keyboardType="number-pad"
            maxLength={10}
          />
          <FormField
            label={C.fields.pin}
            value={pin}
            onChangeText={(t) => setPin(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            secureTextEntry
            autoCapitalize="none"
          />
          <Pressable onPress={() => setFlow('change')} style={styles.linkBtn}>
            <Text style={styles.linkText}>{C.changePin}</Text>
          </Pressable>
          <Pressable onPress={() => setFlow('reset')} style={styles.linkBtn}>
            <Text style={styles.linkText}>{C.forgotPin}</Text>
          </Pressable>
          <Pressable onPress={() => setFlow('support')} style={styles.linkBtn}>
            <Text style={styles.linkText}>{C.needSupport}</Text>
          </Pressable>
        </FormSection>
      ) : null}

      {flow === 'change' ? (
        <FormSection>
          <FormField
            label={C.fields.mobile}
            value={mobile}
            onChangeText={(t) => setMobile(t.replace(/\D/g, '').slice(0, 10))}
            keyboardType="number-pad"
            maxLength={10}
          />
          <FormField
            label={C.fieldsCurrentPin}
            value={pin}
            onChangeText={(t) => setPin(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            secureTextEntry
            autoCapitalize="none"
          />
          <FormField
            label={C.fields.newPin}
            value={newPin}
            onChangeText={(t) => setNewPin(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            secureTextEntry
            autoCapitalize="none"
          />
          <Pressable onPress={() => setFlow('reset')} style={styles.linkBtn}>
            <Text style={styles.linkText}>{C.forgotPin}</Text>
          </Pressable>
        </FormSection>
      ) : null}

      {flow === 'reset' ? (
        <FormSection>
          <FormField
            label={C.fields.mobile}
            value={mobile}
            onChangeText={(t) => setMobile(t.replace(/\D/g, '').slice(0, 10))}
            keyboardType="number-pad"
            maxLength={10}
          />
          <DobPicker label={C.fields.dob} value={dob} onChange={setDob} />
          <FormField
            label={C.fields.newPin}
            value={newPin}
            onChangeText={(t) => setNewPin(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            secureTextEntry
            autoCapitalize="none"
          />
          <Pressable onPress={() => setFlow('change')} style={styles.linkBtn}>
            <Text style={styles.linkText}>{C.changePin}</Text>
          </Pressable>
          <Pressable onPress={() => setFlow('support')} style={styles.linkBtn}>
            <Text style={styles.linkText}>{C.needSupport}</Text>
          </Pressable>
        </FormSection>
      ) : null}

      {flow === 'support' ? (
        <FormSection>
          <FormField
            label={C.fields.name}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
          <FormField
            label={C.fields.mobile}
            value={mobile}
            onChangeText={(t) => setMobile(t.replace(/\D/g, '').slice(0, 10))}
            keyboardType="number-pad"
            maxLength={10}
          />
          <FormField
            label={C.fields.organization}
            value={organization}
            onChangeText={setOrganization}
            autoCapitalize="words"
          />
          <FormField
            label={C.fields.workEmail}
            value={supportEmail}
            onChangeText={setSupportEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <FormField
            label={C.supportNote}
            value={supportNote}
            onChangeText={setSupportNote}
            multiline
          />
        </FormSection>
      ) : null}
    </StudioFormShell>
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
  headline: {
    fontFamily: DisplayFonts.bold,
    fontSize: PraaniTheme.type.title.fontSize,
    lineHeight: PraaniTheme.type.title.lineHeight,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    marginTop: -8,
    marginBottom: PraaniTheme.spacing.lg,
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
    gap: 12,
    marginBottom: 8,
  },
  checkboxHit: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 2,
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
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxOn: {
    backgroundColor: PraaniTheme.primary,
    borderColor: PraaniTheme.primary,
  },
  checkMark: { color: '#fff', fontSize: 13, fontFamily: HomeFonts.bold },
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
