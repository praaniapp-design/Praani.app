import React, { useCallback, useState } from 'react'
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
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
import { HomeFonts } from '../constants/HomeTypography'
import { ProductCopy } from '../constants/ProductCopy'
import { useEntitlements } from '../hooks/useEntitlements'
import { fetchMemberProfile } from '../services/billing/memberAuth'
import {
  fetchOrgEmailVerifyStatus,
  sendOrgEmailVerifyLink,
} from '../services/billing/orgEmailVerify'
import { ensureKitAuthSession } from '../services/billing/runBillingSync'
import { getSupabase } from '../services/billing/supabase'
import { fetchOwnHeadphoneClaim, submitHeadphoneClaim } from '../services/billing/kitCheckout'
import { validateOrganizationEmail } from '../services/billing/organizationEmail'
import type { MainStackParamList } from '../types'
import { showUserMessage } from '../utils/showUserMessage'
import { toUserFacingError } from '../utils/userFacingError'

const C = ProductCopy.shipping

const STATE_OPTIONS = INDIAN_STATES_AND_UTS.map((s) => ({ label: s, value: s }))

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'HeadphoneClaim'>
}

export function HeadphoneClaimScreen({ navigation }: Props): React.ReactElement {
  const { username, displayName, isPro } = useEntitlements()
  const [fullName, setFullName] = useState(displayName ?? '')
  const [mobile, setMobile] = useState(username ?? '')
  const [street, setStreet] = useState('')
  const [line2, setLine2] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [pin, setPin] = useState('')
  const [organizationEmail, setOrganizationEmail] = useState('')
  const [employeeCode, setEmployeeCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [sendBusy, setSendBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [emailVerified, setEmailVerified] = useState(false)
  const [linkSent, setLinkSent] = useState(false)
  const [statusReady, setStatusReady] = useState(false)
  const [claimSuccess, setClaimSuccess] = useState(false)
  const [alreadyClaimed, setAlreadyClaimed] = useState(false)
  const [existingClaimStatus, setExistingClaimStatus] = useState<string | null>(null)

  const refreshVerifyStatus = useCallback(async () => {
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
      if (profile.fullName) {
        setFullName(profile.fullName)
      }
      if (profile.username) {
        setMobile(profile.username)
      }

      const status = await fetchOrgEmailVerifyStatus(supabase)
      const verifiedEmail = status.email ?? ''
      const pending = status.pendingEmail ?? ''

      setOrganizationEmail((prev) => {
        if (verifiedEmail && status.verified) {
          return verifiedEmail
        }
        if (prev.trim()) {
          return prev
        }
        return verifiedEmail || pending || profile.workEmail || ''
      })

      setEmailVerified(Boolean(status.verified && verifiedEmail))
      if (status.verified) {
        setLinkSent(false)
      } else if (pending) {
        setLinkSent(true)
      }
    } catch {
      // keep local state
    } finally {
      setStatusReady(true)
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      void refreshVerifyStatus()
    }, [refreshVerifyStatus])
  )

  if (!isPro) {
    return (
      <StudioFormShell title={C.title} onBack={() => navigation.goBack()}>
        <View style={styles.gate}>
          <Icon name="headset-outline" size={36} color={PraaniTheme.primary} />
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
        : ProductCopy.membership.claimStatusPending
    return (
      <StudioFormShell title={C.title} onBack={() => navigation.goBack()}>
        <View style={styles.gate}>
          <Icon name="headset-outline" size={36} color={PraaniTheme.primary} />
          <Text style={styles.gateTitle}>{C.alreadyClaimedTitle}</Text>
          <Text style={styles.gateBody}>{C.alreadyClaimedBody}</Text>
          <Text style={styles.claimedStatus}>{statusLabel}</Text>
          <Button
            label={C.claimSuccessCta}
            onPress={() => navigation.navigate('Profile')}
            fullWidth
          />
        </View>
      </StudioFormShell>
    )
  }

  const onSendLink = async () => {
    setFormError(null)
    const emailError = validateOrganizationEmail(organizationEmail)
    if (emailError) {
      setFormError(emailError)
      showUserMessage(C.verifyTitle, emailError)
      return
    }
    setSendBusy(true)
    try {
      await ensureKitAuthSession()
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(C.errors.unavailable)
      }
      await sendOrgEmailVerifyLink(supabase, organizationEmail)
      setEmailVerified(false)
      setLinkSent(true)
      showUserMessage(C.verifyTitle, C.checkInbox)
    } catch (e) {
      const msg = toUserFacingError(e, C.errors.sendFailed)
      setFormError(msg)
      showUserMessage(C.verifyTitle, msg)
    } finally {
      setSendBusy(false)
    }
  }

  const onSubmit = async () => {
    setFormError(null)
    if (!emailVerified) {
      setFormError(C.errors.verifyRequired)
      showUserMessage(C.title, C.errors.verifyRequired)
      return
    }
    const branchAddress = formatIndianShippingAddress({ street, line2, city, state, pin })
    const emailError = validateOrganizationEmail(organizationEmail)
    if (
      !fullName.trim() ||
      !street.trim() ||
      !line2.trim() ||
      !city.trim() ||
      !isIndianStateOrUt(state) ||
      pin.replace(/\D/g, '').length !== 6 ||
      mobile.replace(/\D/g, '').length !== 10 ||
      !employeeCode.trim() ||
      emailError
    ) {
      const msg =
        emailError ??
        (!isIndianStateOrUt(state) && state.trim() ? C.errors.stateInvalid : null) ??
        C.errors.required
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
        fullName: fullName.trim(),
        organizationEmail: organizationEmail.trim(),
        ecNo: employeeCode.trim(),
        branchAddress,
        mobile: mobile.trim(),
      })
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
      <StudioFormShell title={C.title} onBack={() => navigation.goBack()}>
        <View style={styles.gate}>
          <Icon name="checkmark-circle" size={44} color={PraaniTheme.primary} />
          <Text style={styles.gateTitle}>{C.claimSuccessTitle}</Text>
          <Text style={styles.gateBody}>{C.claimSuccessBody}</Text>
          <Button label={C.claimSuccessCta} onPress={() => navigation.goBack()} fullWidth />
        </View>
      </StudioFormShell>
    )
  }

  return (
    <StudioFormShell
      title={C.title}
      onBack={() => navigation.goBack()}
      keyboardAvoid
      footer={
        emailVerified ? (
          <View style={styles.footer}>
            {formError ? <Text style={styles.formError}>{formError}</Text> : null}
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
          </View>
        ) : (
          <View style={styles.footer}>
            {formError ? <Text style={styles.formError}>{formError}</Text> : null}
            <Button
              label={sendBusy ? C.submitting : linkSent ? C.resendLink : C.sendLink}
              onPress={() => {
                if (!sendBusy) {
                  void onSendLink()
                }
              }}
              fullWidth
              loading={sendBusy}
            />
          </View>
        )
      }
    >
      <View style={styles.product}>
        <View style={styles.productThumb}>
          <Icon name="headset-outline" size={28} color={PraaniTheme.primary} />
        </View>
        <View style={styles.productCopy}>
          <Text style={styles.productName}>{C.productName}</Text>
          <Text style={styles.productMeta}>{C.productMeta}</Text>
          <Text
            style={styles.policyLink}
            onPress={() => navigation.navigate('LegalDocument', { doc: 'shipping' })}
            accessibilityRole="link"
          >
            {C.policyLink}
          </Text>
        </View>
      </View>

      <FormSection title={C.verifyTitle}>
        <Text style={styles.verifyBody}>{C.verifyBody}</Text>
        <FormField
          label={C.fields.organizationEmail}
          value={organizationEmail}
          onChangeText={(t) => {
            setOrganizationEmail(t)
            setEmailVerified(false)
            setLinkSent(false)
          }}
          autoCapitalize="none"
          keyboardType="email-address"
          readOnly={emailVerified}
        />
        {!statusReady ? (
          <ActivityIndicator color={PraaniTheme.primary} style={styles.spinner} />
        ) : emailVerified ? (
          <View style={styles.verifiedRow}>
            <Icon name="checkmark-circle" size={18} color={PraaniTheme.primary} />
            <Text style={styles.verifiedText}>{C.verified}</Text>
          </View>
        ) : linkSent ? (
          <Text style={styles.inboxHint}>{C.checkInbox}</Text>
        ) : null}
      </FormSection>

      {emailVerified ? (
        <>
          <FormSection title={C.sections.delivery}>
            <FormField
              label={C.fields.fullName}
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
            />
            <FormField
              label={C.fields.address}
              value={street}
              onChangeText={setStreet}
              autoCapitalize="words"
            />
            <FormField
              label={C.fields.addressLine2}
              value={line2}
              onChangeText={setLine2}
              autoCapitalize="words"
            />
            <FormField
              label={C.fields.city}
              value={city}
              onChangeText={setCity}
              autoCapitalize="words"
            />
            <FormSelect
              label={C.fields.state}
              value={state}
              options={STATE_OPTIONS}
              onChange={setState}
              placeholder={C.statePlaceholder}
              searchable
              searchPlaceholder={C.stateSearch}
            />
            <FormField
              label={C.fields.pin}
              value={pin}
              onChangeText={(t) => setPin(t.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              maxLength={6}
            />
            <FormField
              label={C.fields.mobile}
              value={mobile}
              onChangeText={(t) => setMobile(t.replace(/\D/g, '').slice(0, 10))}
              keyboardType="number-pad"
              maxLength={10}
              helper={C.mobileDifferentHint}
            />
          </FormSection>

          <FormSection title={C.sections.organization}>
            <FormField
              label={C.fields.employeeNumber}
              value={employeeCode}
              onChangeText={setEmployeeCode}
              autoCapitalize="characters"
            />
          </FormSection>
        </>
      ) : null}
    </StudioFormShell>
  )
}

const styles = StyleSheet.create({
  gate: {
    alignItems: 'center',
    gap: 12,
    paddingTop: 24,
    paddingHorizontal: 8,
  },
  gateTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: PraaniTheme.ink,
    textAlign: 'center',
  },
  gateBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 20,
  },
  claimedStatus: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.primary,
    marginBottom: 8,
  },
  product: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingBottom: 24,
    marginBottom: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: PraaniTheme.border,
  },
  productThumb: {
    width: 72,
    height: 72,
    borderRadius: 14,
    backgroundColor: HomeStudioTheme.canvas,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productCopy: { flex: 1, gap: 4 },
  productName: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  productMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  policyLink: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.primary,
    marginTop: 4,
  },
  verifyBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    lineHeight: 20,
    marginBottom: 8,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  verifiedText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
  inboxHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.sub,
    marginTop: 4,
    lineHeight: 18,
  },
  footer: { gap: 8 },
  formError: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#B42318',
    textAlign: 'center',
  },
  spinner: { marginTop: 4 },
})
