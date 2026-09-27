import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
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
import {
  FormField,
  FormSection,
  formatIndianShippingAddress,
} from '../components/membership/FormPrimitives'
import { FormSelect } from '../components/membership/FormSelect'
import { StudioFormShell } from '../components/membership/StudioFormShell'
import { Icon } from '../components/ui/Icon'
import { INDIAN_STATES_AND_UTS, isIndianStateOrUt } from '../constants/IndianStates'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { HomeFonts, NumericFonts } from '../constants/HomeTypography'
import { ProductCopy } from '../constants/ProductCopy'
import { useEntitlements } from '../hooks/useEntitlements'
import { fetchMemberProfile } from '../services/billing/memberAuth'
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
import { ensureKitAuthSession } from '../services/billing/runBillingSync'
import { getSupabase } from '../services/billing/supabase'
import { fetchOwnHeadphoneClaim, submitHeadphoneClaim } from '../services/billing/kitCheckout'
import { validateOrganizationEmail } from '../services/billing/organizationEmail'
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
  const leaveClaim = () => {
    if (navigation.canGoBack()) {
      navigation.goBack()
      return
    }
    goToMainHome(navigation)
  }
  const { username, displayName, isPro } = useEntitlements()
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
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [maskedEmail, setMaskedEmail] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [statusReady, setStatusReady] = useState(false)
  const [claimSuccess, setClaimSuccess] = useState(false)
  const [etaDate, setEtaDate] = useState<Date | null>(null)
  const [alreadyClaimed, setAlreadyClaimed] = useState(false)
  const [existingClaimStatus, setExistingClaimStatus] = useState<string | null>(null)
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
    try {
      await ensureKitAuthSession()
      const supabase = getSupabase()
      if (!supabase) {
        return
      }
      const existing = await fetchOwnHeadphoneClaim(supabase)
      if (existing) {
        setAlreadyClaimed(true)
        setExistingClaimStatus(existing.status ?? 'pending')
        setStatusReady(true)
        return
      }
      setAlreadyClaimed(false)
      const profile = await fetchMemberProfile(supabase)
      const name = profile.fullName || displayName || ''
      const mobile = profile.billingMobile || profile.username || username || ''

      if (name) {
        setFullName(name)
        setShipName((prev) => prev || name)
      }
      if (mobile) {
        setAccountMobile(mobile)
        setShipMobile((prev) => prev || mobile)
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
      // keep local state
    } finally {
      setStatusReady(true)
    }
  }, [displayName, username])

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

  if (statusReady && alreadyClaimed) {
    const statusLabel =
      existingClaimStatus === 'shipped'
        ? ProductCopy.membership.claimStatusShipped
        : existingClaimStatus === 'delivered'
        ? ProductCopy.membership.claimStatusDelivered
        : ProductCopy.membership.claimStatusClaimed
    return (
      <StudioFormShell title={C.title} onBack={leaveClaim}>
        <View style={styles.gate}>
          <View style={styles.gateIcon}>
            <Icon name="checkmark-circle" size={36} color={PraaniTheme.primary} />
          </View>
          <Text style={styles.gateTitle}>{C.alreadyClaimedTitle}</Text>
          <Text style={styles.gateBody}>{C.alreadyClaimedBody}</Text>
          <Text style={styles.claimedStatus}>{statusLabel}</Text>
          <Button label={C.claimSuccessCta} onPress={() => goToMainHome(navigation)} fullWidth />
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
    if (!emailVerified) {
      setFormError(C.errors.verifyRequired)
      showUserMessage(C.title, C.errors.verifyRequired)
      return
    }

    const delivery = {
      name: shipName.trim() || fullName.trim() || 'Member',
      street: shipStreet.trim(),
      line2: shipLine2.trim(),
      city: shipCity.trim(),
      state: shipState.trim(),
      pin: shipPin.trim(),
      mobile: normalizeIndianMobile(shipMobile),
    }

    const emailError = validateOrganizationEmail(organizationEmail)
    const addressOk =
      delivery.name.length >= 2 &&
      delivery.street.length >= 8 &&
      delivery.city.length >= 2 &&
      isIndianStateOrUt(delivery.state) &&
      /^\d{6}$/.test(delivery.pin) &&
      isValidIndianMobile(delivery.mobile)

    if (!employeeCode.trim() || emailError || !addressOk) {
      const msg =
        emailError ??
        (!isIndianStateOrUt(delivery.state) && delivery.state ? C.errors.stateInvalid : null) ??
        C.errors.required
      setFormError(msg)
      showUserMessage(C.title, msg)
      return
    }

    const branchAddress = formatIndianShippingAddress({
      street: delivery.street,
      line2: delivery.line2,
      city: delivery.city,
      state: delivery.state,
      pin: delivery.pin,
    })

    setBusy(true)
    try {
      await ensureKitAuthSession()
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      await submitHeadphoneClaim(supabase, {
        fullName: delivery.name,
        organizationEmail: organizationEmail.trim(),
        ecNo: employeeCode.trim(),
        branchAddress,
        mobile: delivery.mobile,
      })
      const eta = addDays(new Date(), 15)
      setEtaDate(eta)
      setClaimSuccess(true)
    } catch (e) {
      const msg = toUserFacingError(e, C.errors.failed)
      setFormError(msg)
      showUserMessage(C.title, msg)
    } finally {
      setBusy(false)
    }
  }

  if (claimSuccess) {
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
          <Text style={styles.gateTitle}>{C.claimSuccessTitle}</Text>
          <Text style={styles.gateBody}>{successBody}</Text>

          {/* Interactive Order Timeline Tracker */}
          <View style={styles.timelineCard}>
            <Text style={styles.timelineCardTitle}>Fulfillment Status</Text>
            <View style={styles.timelineRow}>
              <View style={styles.timelineNode}>
                <View style={[styles.timelineDot, styles.timelineDotActive]}>
                  <Text style={styles.timelineCheck}>✓</Text>
                </View>
                <Text style={styles.timelineNodeLabel}>Claimed</Text>
              </View>
              <View style={styles.timelineLine} />
              <View style={styles.timelineNode}>
                <View style={[styles.timelineDot, styles.timelineDotActive]}>
                  <Text style={styles.timelineCheck}>✓</Text>
                </View>
                <Text style={styles.timelineNodeLabel}>Processing</Text>
              </View>
              <View style={styles.timelineLine} />
              <View style={styles.timelineNode}>
                <View style={styles.timelineDot}>
                  <Text style={styles.timelineDotNum}>3</Text>
                </View>
                <Text style={styles.timelineNodeLabel}>Dispatch</Text>
              </View>
              <View style={styles.timelineLine} />
              <View style={styles.timelineNode}>
                <View style={styles.timelineDot}>
                  <Text style={styles.timelineDotNum}>4</Text>
                </View>
                <Text style={styles.timelineNodeLabel}>Delivered</Text>
              </View>
            </View>
          </View>
        </View>
      </StudioFormShell>
    )
  }

  const footer = (() => {
    if (emailVerified) {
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
          {formError ? <Text style={styles.formError}>{formError}</Text> : null}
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
              {[formatIndianMobile(accountMobile), organizationName].filter(Boolean).join(' · ')}
            </Text>
          </View>

          <View style={styles.emailCard}>
            <Text style={styles.emailCardTitle}>{C.sections.email}</Text>
            <FormField
              label={C.fields.organizationEmail}
              value={organizationEmail}
              onChangeText={(t) => {
                setOrganizationEmail(t)
                if (!emailVerified) {
                  setOtpSent(false)
                  setOtp('')
                  setMaskedEmail(null)
                }
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              readOnly={emailVerified}
              required={!emailVerified}
            />
            {/* MSG91 custom UI captcha mount (required when exposeMethods: true). */}
            {Platform.OS === 'web' && !emailVerified ? (
              <View
                nativeID={claimEmailCaptchaRenderId()}
                style={styles.captchaHost}
                accessibilityLabel="Verification captcha"
              />
            ) : null}
            {emailVerified ? (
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

          {emailVerified ? (
            <FormSection title={C.sections.delivery}>
              <Text style={styles.shipHint}>{C.shipHint}</Text>
              <Text style={styles.shipRequired}>{C.shipRequiredNote}</Text>
              <FormField
                label={C.fields.fullName}
                value={shipName}
                onChangeText={setShipName}
                autoCapitalize="words"
                required
              />
              <FormField
                label={C.fields.address}
                value={shipStreet}
                onChangeText={setShipStreet}
                multiline
                required
              />
              <FormField
                label={C.fields.addressLine2}
                value={shipLine2}
                onChangeText={setShipLine2}
              />
              <FormField
                label={C.fields.city}
                value={shipCity}
                onChangeText={setShipCity}
                autoCapitalize="words"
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
              />
              <FormField
                label={C.fields.pin}
                value={shipPin}
                onChangeText={(t) => setShipPin(t.replace(/\D/g, '').slice(0, 6))}
                keyboardType="number-pad"
                maxLength={6}
                required
              />
              <FormField
                label={C.fields.mobile}
                value={shipMobile}
                onChangeText={(t) => setShipMobile(t.replace(/\D/g, '').slice(0, 10))}
                keyboardType="number-pad"
                maxLength={10}
                required
                helper={C.mobileDifferentHint}
              />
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
    fontSize: 13,
    color: PraaniTheme.sub,
  },
  policyLink: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.primary,
    marginTop: 4,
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
    fontSize: 13,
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
    fontSize: 12,
    lineHeight: 16,
    color: PraaniTheme.muted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  spinner: { marginVertical: 24 },
  verifyBody: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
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
    fontSize: 13,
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
    fontSize: 13,
    lineHeight: 19,
    color: PraaniTheme.ink,
  },
  otpLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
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
    fontSize: 13,
    color: PraaniTheme.primary,
    marginBottom: 14,
  },
  footer: { gap: 8 },
  formError: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.danger,
    textAlign: 'center',
  },
  resendBtn: {
    alignItems: 'center',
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
    fontSize: 12,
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
    fontSize: 12,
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
