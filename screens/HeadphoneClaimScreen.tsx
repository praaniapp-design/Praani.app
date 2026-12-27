import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInput as TextInputType,
} from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { Button } from '../components/ui/Button'
import { FormField, FormSection } from '../components/membership/FormPrimitives'
import { FormSelect } from '../components/membership/FormSelect'
import { StudioFormShell } from '../components/membership/StudioFormShell'
import { Icon } from '../components/ui/Icon'
import { INDIAN_STATES_AND_UTS, isIndianStateOrUt } from '../constants/IndianStates'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { HomeFonts, NumericFonts } from '../constants/HomeTypography'
import { ProductCopy } from '../constants/ProductCopy'
import { useEntitlements } from '../hooks/useEntitlements'
import { fetchMemberProfile, loginMemberWithOtp } from '../services/billing/memberAuth'
import { getOrCreateInstallId } from '../services/billing/installId'
import {
  isEmailOrGoogleAuthUser,
  isGoogleMemberUsername,
  GoogleReturn,
} from '../services/auth/googleIdentity'
import { SignInScreen } from '../components/auth/SignInScreen'
import { MobileOtpPanel } from '../components/auth/MobileOtpPanel'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { setMemberSessionActive } from '../redux/billingSlice'
import {
  fetchOrgEmailVerifyStatus,
  resendOrgEmailOtp,
  sendOrgEmailOtp,
  verifyOrgEmailOtp,
} from '../services/billing/orgEmailVerify'
import {
  claimEmailCaptchaRenderId,
  releaseClaimEmailWidget,
} from '../services/auth/msg91ClaimEmailOtpWidget'
import {
  ensureKitAuthSession,
  refreshBillingEntitlements,
} from '../services/billing/runBillingSync'
import { getSupabase } from '../services/billing/supabase'
import {
  ClaimError,
  fetchOwnHeadphoneClaim,
  submitHeadphoneClaim,
  updateHeadphoneClaim,
  type OwnClaim,
} from '../services/billing/kitCheckout'
import { BACKEND_V2 } from '../services/billing/backendCompat'
import { ClaimTimeline } from '../components/membership/ClaimTimeline'
import {
  canEditClaim,
  cleanMobile,
  cleanPin,
  deriveOrganizationFromEmail,
  normalizeClaimStatus,
  validateDelivery,
  type DeliveryErrors,
} from '../services/billing/claimRules'
import { AppConfig } from '../constants/AppConfig'
import { validateOrganizationEmail } from '../services/billing/organizationEmail'
import { workEmailVerifyEnabled } from '../services/billing/workEmailFlags'
import { WorkEmailDeclaration } from '../components/billing/WorkEmailDeclaration'
import {
  formatIndianMobile,
  isValidIndianMobile,
  normalizeIndianMobile,
} from '../services/billing/indianPhone'
import type { MainStackParamList } from '../types'
import { showUserMessage } from '../utils/showUserMessage'
import { toUserFacingError } from '../utils/userFacingError'
import { goToMainHome } from '../utils/navigateToMain'

const C = ProductCopy.shipping
const STATE_OPTIONS = INDIAN_STATES_AND_UTS.map((s) => ({ label: s, value: s }))
const OTP_LEN = 4
const RESEND_SECONDS = 30

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'HeadphoneClaim'>
}

/** localhost only: ?preview=claim-pending|packed|shipped|delivered|form lets us walk these screens without a backend. */
function localClaimPreview(): string | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return null
  }
  try {
    const host = window.location.hostname
    if (host !== 'localhost' && host !== '127.0.0.1') {
      return null
    }
    const v = new URLSearchParams(window.location.search).get('preview')
    return v && v.startsWith('claim-') ? v.slice(6) : null
  } catch {
    return null
  }
}

function addDays(from: Date, days: number): Date {
  const d = new Date(from)
  d.setDate(d.getDate() + days)
  return d
}

function formatEta(date: Date): string {
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function HeadphoneClaimScreen({ navigation }: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const leaveClaim = () => {
    if (navigation.canGoBack()) {
      navigation.goBack()
      return
    }
    goToMainHome(navigation)
  }
  const { username, displayName, isPro: isProReal } = useEntitlements()
  const preview = localClaimPreview()
  const isPro = isProReal || Boolean(preview)
  const [fullName, setFullName] = useState(displayName ?? '')
  const [accountMobile, setAccountMobile] = useState(username ?? '')
  const [organizationName, setOrganizationName] = useState('')
  const [organizationEmail, setOrganizationEmail] = useState('')
  const [employeeCode, setEmployeeCode] = useState('')
  const [shipName, setShipName] = useState(displayName ?? '')
  const [shipStreet, setShipStreet] = useState('')
  const [shipLine2, setShipLine2] = useState('')
  const [shipCity, setShipCity] = useState('')
  const [shipState, setShipState] = useState('')
  const [shipPin, setShipPin] = useState('')
  const [shipMobile, setShipMobile] = useState(username ?? '')
  const [busy, setBusy] = useState(false)
  const [sendBusy, setSendBusy] = useState(false)
  const [verifyBusy, setVerifyBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [emailVerified, setEmailVerified] = useState(false)
  const [declared, setDeclared] = useState(false)
  const [declError, setDeclError] = useState<string | null>(null)
  // With email verification off, the email field and declaration open the form directly.
  const emailReady = workEmailVerifyEnabled ? emailVerified : true
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [maskedEmail, setMaskedEmail] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [statusReady, setStatusReady] = useState(false)
  const [claimSuccess, setClaimSuccess] = useState(false)
  const [etaDate, setEtaDate] = useState<Date | null>(null)
  const [alreadyClaimed, setAlreadyClaimed] = useState(false)
  const [claim, setClaim] = useState<OwnClaim | null>(null)
  const [editing, setEditing] = useState(false)
  const [justClaimed, setJustClaimed] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<DeliveryErrors>({})
  const [loadFailed, setLoadFailed] = useState(false)
  const [needsSignIn, setNeedsSignIn] = useState<boolean | null>(preview ? false : null)
  const otpRef = useRef<TextInputType>(null)
  const sendLockRef = useRef(false)
  const verifyLockRef = useRef(false)

  useEffect(() => {
    if (cooldown <= 0) {
      return
    }
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const refresh = useCallback(async () => {
    if (preview) {
      const t = new Date('2026-10-15T10:00:00+05:30').toISOString()
      if (preview === 'form') {
        setEmailVerified(true)
        setOrganizationEmail('asha.rao@acme-labs.com')
        setStatusReady(true)
        return
      }
      setAlreadyClaimed(true)
      setClaim({
        id: 'preview',
        status: preview,
        createdAt: t,
        packedAt: preview === 'pending' ? null : t,
        shippedAt: preview === 'shipped' || preview === 'delivered' ? t : null,
        deliveredAt: preview === 'delivered' ? t : null,
        courier: preview === 'shipped' || preview === 'delivered' ? 'Courier' : null,
        trackingRef: preview === 'shipped' || preview === 'delivered' ? 'TRK-0000' : null,
        name: 'Asha Rao',
        street: '12 MG Road, Indiranagar',
        line2: '',
        city: 'Bengaluru',
        state: 'Karnataka',
        pin: '560038',
        mobile: '9845012345',
      })
      setShipName('Asha Rao')
      setShipStreet('12 MG Road, Indiranagar')
      setShipCity('Bengaluru')
      setShipState('Karnataka')
      setShipPin('560038')
      setShipMobile('9845012345')
      setNeedsSignIn(false)
      setStatusReady(true)
      return
    }
    // Never spin forever: if loading stalls, fall through to the error state.
    const stall = setTimeout(() => {
      setLoadFailed(true)
      setNeedsSignIn((v) => (v === null ? false : v))
      setStatusReady(true)
    }, 12000)
    try {
      await ensureKitAuthSession()
      const supabase = getSupabase()
      if (!supabase) {
        setNeedsSignIn(true)
        return
      }
      const { data: sessionData } = await supabase.auth.getSession()
      setLoadFailed(false)
      const existing = await fetchOwnHeadphoneClaim(supabase)
      if (existing) {
        setAlreadyClaimed(true)
        setClaim(existing)
        setShipName(existing.name)
        setShipStreet(existing.street)
        setShipLine2(existing.line2)
        setShipCity(existing.city)
        setShipState(existing.state)
        setShipPin(existing.pin)
        // Only the member's own typed claim number, and only if it is a real Indian mobile.
        setShipMobile(
          isValidIndianMobile(existing.mobile) ? normalizeIndianMobile(existing.mobile) : ''
        )
        // Signed in with a claim on file: show it (left null, the screen spun forever).
        setNeedsSignIn(false)
        setStatusReady(true)
        return
      }
      setAlreadyClaimed(false)
      const profile = await fetchMemberProfile(supabase)
      const google =
        isEmailOrGoogleAuthUser(sessionData.session?.user) ||
        profile.authProvider === 'google' ||
        profile.authProvider === 'email'
      const phoneMember = isValidIndianMobile(
        normalizeIndianMobile(
          profile.reminderMobile ||
            (isGoogleMemberUsername(profile.username) ? '' : profile.username || '')
        )
      )
      setNeedsSignIn(!google && !phoneMember)
      const name = profile.fullName || displayName || ''
      const mobile = profile.billingMobile || profile.username || username || ''

      if (name) {
        setFullName(name)
        setShipName((prev) => prev || name)
      }
      if (mobile) {
        setAccountMobile(mobile)
        // Delivery mobile is never prefilled from the account: the member types it.
      }
      if (profile.organizationName) {
        setOrganizationName(profile.organizationName)
      }
      if (profile.billingEmployeeId) {
        setEmployeeCode(profile.billingEmployeeId)
      }
      if (profile.billingAddress) {
        setShipStreet((prev) => prev || profile.billingAddress || '')
      }
      if (profile.billingAddressLine2) {
        setShipLine2((prev) => prev || profile.billingAddressLine2 || '')
      }
      if (profile.billingCity) {
        setShipCity((prev) => prev || profile.billingCity || '')
      }
      if (profile.billingState) {
        setShipState((prev) => prev || profile.billingState || '')
      }
      if (profile.billingPincode) {
        setShipPin((prev) => prev || profile.billingPincode || '')
      }

      if (!workEmailVerifyEnabled) {
        setOrganizationEmail((prev) => prev || profile.workEmail || '')
        return
      }
      const status = await fetchOrgEmailVerifyStatus(supabase)
      const verifiedEmail = status.email ?? ''
      const pending = status.pendingEmail ?? ''
      // Prefill email if known, but never auto-advance to OTP-sent UI.
      // User must always tap Send OTP explicitly.
      const email =
        (status.verified && verifiedEmail) || profile.workEmail || verifiedEmail || pending || ''
      setOrganizationEmail(email)
      const verified = Boolean(status.verified && verifiedEmail)
      setEmailVerified(verified)
      setOtpSent(false)
      setOtp('')
      if (verified) {
        setMaskedEmail(status.maskedEmail)
      } else {
        setMaskedEmail(null)
      }
    } catch {
      // Keep whatever is on screen, but tell the user the status could not load.
      setLoadFailed(true)
      setNeedsSignIn(false)
    } finally {
      clearTimeout(stall)
      setNeedsSignIn((v) => (v === null ? false : v))
      setStatusReady(true)
    }
  }, [displayName, username, preview])

  useFocusEffect(
    useCallback(() => {
      void refresh()
      return () => {
        // Leave claim screen → put mobile MSG91 widget back on window.
        releaseClaimEmailWidget()
      }
    }, [refresh])
  )

  const successBody = useMemo(() => {
    const date = etaDate ? formatEta(etaDate) : formatEta(addDays(new Date(), 15))
    return C.claimSuccessBody.replace('{date}', date)
  }, [etaDate])

  const onClaimPhone = async (payload: { phone: string; accessToken: string; name?: string }) => {
    const supabase = getSupabase()
    if (!supabase) {
      throw new Error(C.errors.unavailable)
    }
    const profile = await loginMemberWithOtp(supabase, {
      phone: payload.phone,
      accessToken: payload.accessToken,
      installId: await getOrCreateInstallId(),
    })
    dispatch(setMemberSessionActive({ phone: payload.phone, name: profile.fullName }))
    await refreshBillingEntitlements(dispatch)
    setNeedsSignIn(false)
    await refresh()
  }

  if (!preview && needsSignIn !== false) {
    if (needsSignIn !== true) {
      return (
        <View
          style={{
            flex: 1,
            backgroundColor: PraaniTheme.canvas,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ActivityIndicator color={PraaniTheme.primary} />
        </View>
      )
    }
    return (
      <SignInScreen
        returnPath={GoogleReturn.claim}
        onBack={leaveClaim}
        onGoogleSignedIn={() => {
          setNeedsSignIn(false)
          void refresh()
        }}
        mobile={
          <MobileOtpPanel
            allowEditPhone
            allowSkip={false}
            requireExistingMember
            autoSend={false}
            title=""
            subtitle=""
            onVerified={(payload) => {
              void onClaimPhone(payload)
            }}
          />
        }
      />
    )
  }

  if (!isPro) {
    return (
      <StudioFormShell title={C.title} onBack={leaveClaim}>
        <View style={styles.gate}>
          <View style={styles.gateIcon}>
            <Icon name="headset-outline" size={32} color={PraaniTheme.primary} />
          </View>
          <Text style={styles.gateTitle}>{C.payFirstTitle}</Text>
          <Text style={styles.gateBody}>{C.payFirstBody}</Text>
          <Button label={C.payFirstCta} onPress={() => navigation.replace('KitJoin')} fullWidth />
        </View>
      </StudioFormShell>
    )
  }

  const emailDerivedOrg = organizationName || deriveOrganizationFromEmail(organizationEmail)

  const onSupport = () => {
    void Linking.openURL(
      `mailto:${AppConfig.supportEmail}?subject=${encodeURIComponent('Praani earbuds claim')}`
    )
  }

  const deliveryForm = (
    <>
      <FormField
        label={C.fields.fullName}
        value={shipName}
        onChangeText={setShipName}
        autoCapitalize="words"
        error={fieldErrors.name}
        required
      />
      <FormField
        label={C.fields.address}
        value={shipStreet}
        onChangeText={setShipStreet}
        multiline
        error={fieldErrors.street}
        required
      />
      <FormField label={C.fields.addressLine2} value={shipLine2} onChangeText={setShipLine2} />
      <FormField
        label={C.fields.city}
        value={shipCity}
        onChangeText={setShipCity}
        autoCapitalize="words"
        error={fieldErrors.city}
        required
      />
      <FormSelect
        label={C.fields.state}
        value={shipState}
        options={STATE_OPTIONS}
        onChange={setShipState}
        placeholder={C.statePlaceholder}
        searchable
        searchPlaceholder={C.stateSearch}
        error={fieldErrors.state}
      />
      <FormField
        label={C.fields.pin}
        value={shipPin}
        onChangeText={(t) => setShipPin(cleanPin(t))}
        keyboardType="number-pad"
        maxLength={6}
        error={fieldErrors.pin}
        required
      />
      <FormField
        label={C.fields.mobile}
        value={shipMobile}
        onChangeText={(t) => setShipMobile(t.replace(/\D/g, '').slice(0, 10))}
        keyboardType="number-pad"
        maxLength={10}
        prefix="+91"
        placeholder="10-digit mobile"
        autoComplete="off"
        error={fieldErrors.mobile}
        required
        helper={C.mobileDifferentHint}
      />
    </>
  )

  const currentDelivery = () => ({
    name: shipName.trim() || fullName.trim(),
    street: shipStreet.trim(),
    line2: shipLine2.trim(),
    city: shipCity.trim(),
    state: shipState.trim(),
    pin: cleanPin(shipPin),
    mobile: cleanMobile(shipMobile),
  })

  const onSaveEdit = async () => {
    setFormError(null)
    const delivery = currentDelivery()
    const errs = validateDelivery(delivery, isIndianStateOrUt)
    setFieldErrors(errs)
    if (Object.keys(errs).length) {
      setFormError(C.errors.fixHighlighted)
      return
    }
    setBusy(true)
    try {
      await ensureKitAuthSession()
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      await updateHeadphoneClaim(supabase, delivery)
      setEditing(false)
      setJustClaimed(false)
      await refresh()
      showUserMessage(C.title, C.editSaved)
    } catch (e) {
      if (e instanceof ClaimError && e.fields) {
        setFieldErrors(e.fields as DeliveryErrors)
      }
      if (e instanceof ClaimError && e.status === 409) {
        setEditing(false)
        await refresh()
      }
      setFormError(toUserFacingError(e, C.errors.editFailed))
    } finally {
      setBusy(false)
    }
  }

  if (statusReady && alreadyClaimed && claim && editing && canEditClaim(claim.status)) {
    return (
      <StudioFormShell
        title={C.editTitle}
        onBack={() => {
          setEditing(false)
          setFieldErrors({})
          setFormError(null)
        }}
        keyboardAvoid
        footer={
          <View style={styles.footer}>
            {formError ? (
              <Text style={styles.formError} accessibilityRole="alert">
                {formError}
              </Text>
            ) : null}
            <Button
              label={busy ? C.saving : C.saveChanges}
              onPress={() => {
                if (!busy) void onSaveEdit()
              }}
              fullWidth
              loading={busy}
            />
          </View>
        }
      >
        <FormSection title={C.sections.delivery}>
          <Text style={styles.shipHint}>{C.editHint}</Text>
          {deliveryForm}
        </FormSection>
      </StudioFormShell>
    )
  }

  if (statusReady && alreadyClaimed && claim) {
    const st = normalizeClaimStatus(claim.status)
    const cancelled = st === 'cancelled'
    const editable = BACKEND_V2 && canEditClaim(st)
    const title = cancelled
      ? C.status.cancelledTitle
      : justClaimed
      ? C.claimSuccessTitle
      : st === 'delivered'
      ? C.status.deliveredTitle
      : st === 'shipped'
      ? C.status.shippedTitle
      : st === 'packed'
      ? C.status.packedTitle
      : C.status.confirmedTitle
    const body = cancelled
      ? C.status.cancelledBody
      : st === 'delivered'
      ? C.status.deliveredBody
      : st === 'shipped'
      ? C.status.shippedBody
      : st === 'packed'
      ? C.status.packedBody
      : successBody
    const address = [
      claim.street,
      claim.line2,
      [claim.city, claim.state, claim.pin].filter(Boolean).join(' '),
    ]
      .filter(Boolean)
      .join('\n')
    return (
      <StudioFormShell
        title={C.title}
        onBack={leaveClaim}
        footer={
          <View style={styles.footer}>
            <Button label={C.claimSuccessCta} onPress={() => goToMainHome(navigation)} fullWidth />
          </View>
        }
      >
        <View style={styles.gate}>
          <View style={styles.gateIcon}>
            <Icon name="checkmark-circle" size={36} color={PraaniTheme.primary} />
          </View>
          <Text style={styles.gateTitle} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.gateBody}>{body}</Text>
          {loadFailed ? <Text style={styles.formError}>{C.status.staleNote}</Text> : null}
          {cancelled ? null : (
            <ClaimTimeline
              status={st}
              at={{
                createdAt: claim.createdAt,
                packedAt: claim.packedAt,
                shippedAt: claim.shippedAt,
                deliveredAt: claim.deliveredAt,
              }}
            />
          )}
          {claim.trackingRef ? (
            <Text style={styles.claimedStatus}>
              {[claim.courier, claim.trackingRef].filter(Boolean).join(' · ')}
            </Text>
          ) : null}
          {address ? (
            <View style={styles.addressCard}>
              <Text style={styles.addressLabel}>{C.status.shipsTo}</Text>
              <Text style={styles.addressText}>{claim.name}</Text>
              <Text style={styles.addressText}>{address}</Text>
              <Text style={styles.addressText}>{formatIndianMobile(claim.mobile)}</Text>
            </View>
          ) : null}
          {editable ? (
            <Button
              label={C.status.editAddress}
              variant="secondary"
              onPress={() => {
                setFieldErrors({})
                setFormError(null)
                setEditing(true)
              }}
              fullWidth
            />
          ) : cancelled || !BACKEND_V2 ? null : (
            <Text style={styles.lockNote}>{C.status.lockedNote}</Text>
          )}
          <Pressable onPress={onSupport} accessibilityRole="link" style={styles.resendBtn}>
            <Text style={styles.resendText}>{C.status.help}</Text>
          </Pressable>
        </View>
      </StudioFormShell>
    )
  }

  const onSendOtp = async (mode: 'send' | 'resend') => {
    if (sendLockRef.current || sendBusy) {
      return
    }
    setFormError(null)
    const emailError = validateOrganizationEmail(organizationEmail)
    if (emailError) {
      setFormError(emailError)
      showUserMessage(C.verifyTitle, emailError)
      return
    }
    sendLockRef.current = true
    setSendBusy(true)
    try {
      await ensureKitAuthSession()
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const result =
        mode === 'resend'
          ? await resendOrgEmailOtp(supabase, organizationEmail)
          : await sendOrgEmailOtp(supabase, organizationEmail)
      setEmailVerified(false)
      setOtpSent(true)
      setOtp('')
      setMaskedEmail(result.maskedEmail)
      setCooldown(result.resendAfterSec || RESEND_SECONDS)
      showUserMessage(C.verifyTitle, C.checkInbox)
      setTimeout(() => otpRef.current?.focus(), 200)
    } catch (e) {
      const msg = toUserFacingError(e, C.errors.sendFailed)
      setFormError(msg)
      showUserMessage(C.verifyTitle, msg)
    } finally {
      setSendBusy(false)
      sendLockRef.current = false
    }
  }

  const onVerifyOtp = async () => {
    if (verifyLockRef.current || verifyBusy) {
      return
    }
    setFormError(null)
    const digits = otp.replace(/\D/g, '')
    if (digits.length < OTP_LEN) {
      setFormError(C.errors.otpRequired)
      showUserMessage(C.verifyTitle, C.errors.otpRequired)
      return
    }
    verifyLockRef.current = true
    setVerifyBusy(true)
    try {
      await ensureKitAuthSession()
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      const result = await verifyOrgEmailOtp(supabase, organizationEmail, digits)
      setEmailVerified(true)
      setOtpSent(false)
      setOtp('')
      setMaskedEmail(result.maskedEmail)
      showUserMessage(C.verifySuccessTitle, C.verifySuccessBody)
    } catch (e) {
      const msg = toUserFacingError(e, C.errors.otpInvalid)
      setFormError(msg)
      showUserMessage(C.verifyTitle, msg)
    } finally {
      setVerifyBusy(false)
      verifyLockRef.current = false
    }
  }

  const onSubmit = async () => {
    setFormError(null)
    if (workEmailVerifyEnabled && !emailVerified) {
      setFormError(C.errors.verifyRequired)
      showUserMessage(C.title, C.errors.verifyRequired)
      return
    }
    if (!workEmailVerifyEnabled && !declared) {
      const msg = 'Please tick the declaration to continue.'
      setDeclError(msg)
      setFormError(msg)
      return
    }

    const delivery = currentDelivery()
    const emailError = validateOrganizationEmail(organizationEmail)
    const errs = validateDelivery(delivery, isIndianStateOrUt)
    setFieldErrors(errs)
    if (emailError || Object.keys(errs).length || !employeeCode.trim()) {
      const msg = emailError ?? C.errors.fixHighlighted
      setFormError(msg)
      showUserMessage(C.title, msg)
      return
    }

    setBusy(true)
    try {
      await ensureKitAuthSession()
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      await submitHeadphoneClaim(supabase, {
        ...delivery,
        organizationEmail: organizationEmail.trim(),
        ecNo: employeeCode.trim(),
        workEmailDeclared: !workEmailVerifyEnabled && declared,
      })
      setEtaDate(addDays(new Date(), 15))
      setJustClaimed(true)
      setClaimSuccess(true)
      await refresh()
    } catch (e) {
      if (e instanceof ClaimError && e.fields) {
        setFieldErrors(e.fields as DeliveryErrors)
      }
      if (e instanceof ClaimError && e.status === 409) {
        // Already on file (double tap or another device): show the status instead.
        await refresh()
        return
      }
      const msg = toUserFacingError(e, C.errors.failed)
      setFormError(msg)
      showUserMessage(C.title, msg)
    } finally {
      setBusy(false)
    }
  }

  if (claimSuccess && !alreadyClaimed) {
    // Claim saved but the status could not be re-read: still confirm.
    return (
      <StudioFormShell
        title={C.title}
        onBack={leaveClaim}
        footer={
          <Button label={C.claimSuccessCta} onPress={() => goToMainHome(navigation)} fullWidth />
        }
      >
        <View style={styles.gate}>
          <View style={styles.gateIcon}>
            <Icon name="checkmark-circle" size={36} color={PraaniTheme.primary} />
          </View>
          <Text style={styles.gateTitle} accessibilityRole="header">
            {C.claimSuccessTitle}
          </Text>
          <Text style={styles.gateBody}>{successBody}</Text>
          <ClaimTimeline status="pending" at={{ createdAt: new Date().toISOString() }} />
        </View>
      </StudioFormShell>
    )
  }

  const footer = (() => {
    if (emailReady) {
      return (
        <Button
          label={busy ? C.submitting : C.submit}
          onPress={() => {
            if (!busy) {
              void onSubmit()
            }
          }}
          fullWidth
          loading={busy}
        />
      )
    }
    if (otpSent) {
      return (
        <>
          <Button
            label={verifyBusy ? C.verifying : C.verifyOtp}
            onPress={() => {
              if (!verifyBusy) {
                void onVerifyOtp()
              }
            }}
            fullWidth
            loading={verifyBusy}
          />
          <Pressable
            onPress={() => {
              if (!sendBusy && cooldown <= 0) {
                void onSendOtp('resend')
              }
            }}
            disabled={sendBusy || cooldown > 0}
            style={styles.resendBtn}
            accessibilityRole="button"
          >
            <Text style={[styles.resendText, (sendBusy || cooldown > 0) && styles.resendDisabled]}>
              {cooldown > 0 ? `${C.resendLink} (${cooldown}s)` : C.resendLink}
            </Text>
          </Pressable>
        </>
      )
    }
    return (
      <Button
        label={sendBusy ? C.submitting : C.sendLink}
        onPress={() => {
          if (!sendBusy) {
            void onSendOtp('send')
          }
        }}
        fullWidth
        loading={sendBusy}
      />
    )
  })()

  return (
    <StudioFormShell
      title={C.title}
      subtitle={C.subtitle}
      onBack={leaveClaim}
      keyboardAvoid
      footer={
        <View style={styles.footer}>
          {formError ? (
            <Text style={styles.formError} accessibilityRole="alert">
              {formError}
            </Text>
          ) : null}
          {footer}
        </View>
      }
    >
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Icon name="headset-outline" size={30} color={PraaniTheme.primary} />
        </View>
        <View style={styles.heroCopy}>
          <Text style={styles.heroName}>{C.productName}</Text>
          <Text style={styles.heroMeta}>{C.productMeta}</Text>
          <Text
            style={styles.policyLink}
            onPress={() => navigation.navigate('LegalDocument', { doc: 'shipping' })}
            accessibilityRole="link"
          >
            {C.policyLink}
          </Text>
        </View>
      </View>

      {!statusReady ? (
        <ActivityIndicator color={PraaniTheme.primary} style={styles.spinner} />
      ) : (
        <>
          <View style={styles.accountStrip}>
            <Text style={styles.accountName}>{fullName || 'Member'}</Text>
            <Text style={styles.accountMeta}>
              {[
                isValidIndianMobile(accountMobile) ? formatIndianMobile(accountMobile) : '',
                emailDerivedOrg,
              ]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          </View>

          <View style={styles.emailCard}>
            <Text style={styles.emailCardTitle}>{C.sections.email}</Text>
            <FormField
              label={C.fields.organizationEmail}
              value={organizationEmail}
              onChangeText={(t) => {
                setOrganizationEmail(t)
                if (workEmailVerifyEnabled && !emailVerified) {
                  setOtpSent(false)
                  setOtp('')
                  setMaskedEmail(null)
                }
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              readOnly={workEmailVerifyEnabled && emailVerified}
              required={!(workEmailVerifyEnabled && emailVerified)}
            />
            {/* MSG91 custom UI captcha mount (required when exposeMethods: true). */}
            {workEmailVerifyEnabled && Platform.OS === 'web' && !emailVerified ? (
              <View
                nativeID={claimEmailCaptchaRenderId()}
                style={styles.captchaHost}
                accessibilityLabel="Verification captcha"
              />
            ) : null}
            {!workEmailVerifyEnabled ? (
              <WorkEmailDeclaration
                checked={declared}
                onChange={(v) => {
                  setDeclared(v)
                  if (v) setDeclError(null)
                }}
                error={declError}
              />
            ) : emailVerified ? (
              <View style={styles.verifiedRow}>
                <Icon name="checkmark-circle" size={18} color={PraaniTheme.primary} />
                <Text style={styles.verifiedText}>{C.verified}</Text>
              </View>
            ) : otpSent ? (
              <>
                <View style={styles.inboxCallout}>
                  <Icon name="mail-outline" size={18} color={PraaniTheme.primary} />
                  <Text style={styles.inboxCalloutText}>
                    {C.otpSentTo.replace('{email}', maskedEmail || 'your email')}
                    {'\n'}
                    {C.checkInbox}
                  </Text>
                </View>
                <Text style={styles.otpLabel}>{C.otpLabel}</Text>
                <TextInput
                  ref={otpRef}
                  style={styles.otpInput}
                  value={otp}
                  onChangeText={(t) => setOtp(t.replace(/\D/g, '').slice(0, OTP_LEN))}
                  keyboardType="number-pad"
                  maxLength={OTP_LEN}
                  textContentType="oneTimeCode"
                  autoComplete="one-time-code"
                  placeholder="••••"
                  placeholderTextColor={PraaniTheme.muted}
                  accessibilityLabel={C.otpLabel}
                  // Do not auto-verify when 4 digits are entered — wait for Verify tap.
                  blurOnSubmit={false}
                />
              </>
            ) : (
              <Text style={styles.verifyBody}>{C.verifyBody}</Text>
            )}
          </View>

          {emailReady ? (
            <FormSection title={C.sections.delivery}>
              <Text style={styles.shipHint}>{C.shipHint}</Text>
              <Text style={styles.shipRequired}>{C.shipRequiredNote}</Text>
              {deliveryForm}
              <FormField
                label={C.fields.employeeNumber}
                value={employeeCode}
                onChangeText={setEmployeeCode}
                autoCapitalize="characters"
                required
              />
            </FormSection>
          ) : null}
        </>
      )}
    </StudioFormShell>
  )
}

const styles = StyleSheet.create({
  addressCard: {
    alignSelf: 'stretch',
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    padding: 16,
    marginBottom: 8,
    gap: 2,
  },
  addressLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: PraaniTheme.muted,
    marginBottom: 4,
  },
  addressText: {
    fontFamily: HomeFonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.ink,
  },
  lockNote: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: PraaniTheme.sub,
    textAlign: 'center',
  },
  gate: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 28,
    paddingHorizontal: 8,
  },
  gateIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: HomeStudioTheme.accentWash,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  gateTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 20,
    color: PraaniTheme.ink,
    textAlign: 'center',
  },
  gateBody: {
    fontFamily: HomeFonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.sub,
    textAlign: 'center',
    marginBottom: 8,
  },
  claimedStatus: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
    marginBottom: 8,
  },
  hero: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 18,
    padding: 16,
    borderRadius: HomeStudioTheme.cardRadius,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    ...PraaniTheme.shadowCard,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: HomeStudioTheme.accentWash,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: { flex: 1, gap: 2, justifyContent: 'center' },
  heroName: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: PraaniTheme.ink,
  },
  heroMeta: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  policyLink: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
    lineHeight: 20,
    paddingVertical: 12,
  },
  accountStrip: {
    marginBottom: 16,
    paddingHorizontal: 4,
    gap: 2,
  },
  accountName: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
  accountMeta: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  emailCard: {
    marginBottom: 22,
    padding: 16,
    borderRadius: HomeStudioTheme.cardRadius,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
  },
  captchaHost: {
    width: '100%',
    minHeight: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  emailCardTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    lineHeight: 16,
    color: PraaniTheme.muted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  spinner: { marginVertical: 24 },
  verifyBody: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    lineHeight: 18,
    color: PraaniTheme.sub,
    marginTop: 2,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  verifiedText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
  inboxCallout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 4,
    marginBottom: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  inboxCalloutText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 19,
    color: PraaniTheme.ink,
  },
  otpLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    marginBottom: 6,
  },
  otpInput: {
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: NumericFonts.medium,
    fontSize: 24,
    letterSpacing: 10,
    textAlign: 'center',
    color: PraaniTheme.ink,
    backgroundColor: HomeStudioTheme.canvas,
  },
  shipHint: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
    marginBottom: 4,
  },
  shipRequired: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
    marginBottom: 14,
  },
  footer: { gap: 8 },
  formError: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.danger,
    textAlign: 'center',
  },
  resendBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 10,
  },
  resendText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
  resendDisabled: {
    color: PraaniTheme.muted,
  },
  timelineCard: {
    width: '100%',
    marginTop: 18,
    padding: 16,
    borderRadius: 16,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    gap: 12,
  },
  timelineCardTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: PraaniTheme.muted,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 4,
  },
  timelineNode: {
    alignItems: 'center',
    gap: 4,
  },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: PraaniTheme.primaryLight,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotActive: {
    backgroundColor: PraaniTheme.primary,
    borderColor: PraaniTheme.primary,
  },
  timelineCheck: {
    color: PraaniTheme.card,
    fontFamily: HomeFonts.bold,
    fontSize: 14,
  },
  timelineDotNum: {
    color: PraaniTheme.sub,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
  },
  timelineNodeLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: PraaniTheme.sub,
  },
  timelineLine: {
    flex: 1,
    height: 2,
    backgroundColor: PraaniTheme.border,
    marginBottom: 16,
  },
})
