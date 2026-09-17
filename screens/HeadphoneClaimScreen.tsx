import React, { useCallback, useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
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
import { PraaniTheme } from '../constants/HomeStudioTheme'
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
import {
  formatIndianMobile,
  isValidIndianMobile,
  normalizeIndianMobile,
} from '../services/billing/indianPhone'
import type { MainStackParamList } from '../types'
import { showUserMessage } from '../utils/showUserMessage'
import { toUserFacingError } from '../utils/userFacingError'

const C = ProductCopy.shipping
const STATE_OPTIONS = INDIAN_STATES_AND_UTS.map((s) => ({ label: s, value: s }))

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
  const { username, displayName, isPro } = useEntitlements()
  const [fullName, setFullName] = useState(displayName ?? '')
  const [billingMobile, setBillingMobile] = useState(username ?? '')
  const [organizationName, setOrganizationName] = useState('')
  const [organizationEmail, setOrganizationEmail] = useState('')
  const [employeeCode, setEmployeeCode] = useState('')
  const [street, setStreet] = useState('')
  const [line2, setLine2] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [pin, setPin] = useState('')
  const [shipSame, setShipSame] = useState(true)
  const [shipName, setShipName] = useState('')
  const [shipStreet, setShipStreet] = useState('')
  const [shipLine2, setShipLine2] = useState('')
  const [shipCity, setShipCity] = useState('')
  const [shipState, setShipState] = useState('')
  const [shipPin, setShipPin] = useState('')
  const [shipMobile, setShipMobile] = useState('')
  const [busy, setBusy] = useState(false)
  const [sendBusy, setSendBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [emailVerified, setEmailVerified] = useState(false)
  const [linkSent, setLinkSent] = useState(false)
  const [statusReady, setStatusReady] = useState(false)
  const [claimSuccess, setClaimSuccess] = useState(false)
  const [etaDate, setEtaDate] = useState<Date | null>(null)
  const [alreadyClaimed, setAlreadyClaimed] = useState(false)
  const [existingClaimStatus, setExistingClaimStatus] = useState<string | null>(null)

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
      if (profile.fullName) {
        setFullName(profile.fullName)
      }
      if (profile.username) {
        setBillingMobile(profile.username)
      }
      if (profile.organizationName) {
        setOrganizationName(profile.organizationName)
      }
      if (profile.billingEmployeeId) {
        setEmployeeCode(profile.billingEmployeeId)
      }
      if (profile.billingAddress) {
        setStreet(profile.billingAddress)
      }
      if (profile.billingAddressLine2) {
        setLine2(profile.billingAddressLine2)
      }
      if (profile.billingCity) {
        setCity(profile.billingCity)
      }
      if (profile.billingState) {
        setState(profile.billingState)
      }
      if (profile.billingPincode) {
        setPin(profile.billingPincode)
      }
      if (profile.billingMobile) {
        setBillingMobile(profile.billingMobile)
        setShipMobile(profile.billingMobile)
      } else if (profile.username) {
        setShipMobile(profile.username)
      }

      const status = await fetchOrgEmailVerifyStatus(supabase)
      const verifiedEmail = status.email ?? ''
      const pending = status.pendingEmail ?? ''
      const email =
        (status.verified && verifiedEmail) || profile.workEmail || verifiedEmail || pending || ''
      setOrganizationEmail(email)
      // Billing save often already verified work email — skip magic-link gate when so.
      const verified =
        Boolean(status.verified && verifiedEmail) ||
        Boolean(profile.workEmailVerified && profile.workEmail)
      setEmailVerified(verified)
      if (!verified && pending) {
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
      void refresh()
    }, [refresh])
  )

  const successBody = useMemo(() => {
    const date = etaDate ? formatEta(etaDate) : formatEta(addDays(new Date(), 15))
    return C.claimSuccessBody.replace('{date}', date)
  }, [etaDate])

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
        : ProductCopy.membership.claimStatusClaimed
    return (
      <StudioFormShell title={C.title} onBack={() => navigation.goBack()}>
        <View style={styles.gate}>
          <Icon name="checkmark-circle" size={44} color={PraaniTheme.primary} />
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

    const useShip = !shipSame
    const delivery = useShip
      ? {
          name: shipName.trim() || fullName.trim(),
          street: shipStreet.trim(),
          line2: shipLine2.trim(),
          city: shipCity.trim(),
          state: shipState.trim(),
          pin: shipPin.trim(),
          mobile: normalizeIndianMobile(shipMobile),
        }
      : {
          name: fullName.trim() || 'Member',
          street: street.trim(),
          line2: line2.trim(),
          city: city.trim(),
          state: state.trim(),
          pin: pin.trim(),
          mobile: normalizeIndianMobile(billingMobile),
        }

    const emailError = validateOrganizationEmail(organizationEmail)
    const addressOk =
      delivery.street.length >= 8 &&
      delivery.city.length >= 2 &&
      isIndianStateOrUt(delivery.state) &&
      /^\d{6}$/.test(delivery.pin) &&
      isValidIndianMobile(delivery.mobile)

    if (!employeeCode.trim() || emailError || !addressOk || (useShip && delivery.name.length < 2)) {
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
      <StudioFormShell title={C.title} onBack={() => navigation.goBack()}>
        <View style={styles.gate}>
          <Icon name="checkmark-circle" size={44} color={PraaniTheme.primary} />
          <Text style={styles.gateTitle}>{C.claimSuccessTitle}</Text>
          <Text style={styles.gateBody}>{successBody}</Text>
          <Button label={C.claimSuccessCta} onPress={() => navigation.goBack()} fullWidth />
        </View>
      </StudioFormShell>
    )
  }

  const canClaim = emailVerified

  return (
    <StudioFormShell
      title={C.title}
      onBack={() => navigation.goBack()}
      keyboardAvoid
      footer={
        <View style={styles.footer}>
          {formError ? <Text style={styles.formError}>{formError}</Text> : null}
          {!emailVerified ? (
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
          ) : (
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
          )}
        </View>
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

      {!statusReady ? (
        <ActivityIndicator color={PraaniTheme.primary} style={styles.spinner} />
      ) : (
        <>
          <FormSection title={C.sections.billing}>
            <FormField
              label={C.fields.fullName}
              value={fullName}
              onChangeText={setFullName}
              readOnly
            />
            <FormField
              label={C.fields.billingMobile}
              value={formatIndianMobile(billingMobile)}
              onChangeText={() => undefined}
              readOnly
              helper={C.mobileReadOnly}
            />
            {organizationName ? (
              <FormField
                label={C.fields.organization}
                value={organizationName}
                onChangeText={setOrganizationName}
                readOnly
              />
            ) : null}
            <FormField
              label={C.fields.organizationEmail}
              value={organizationEmail}
              onChangeText={(t) => {
                setOrganizationEmail(t)
                if (!emailVerified) {
                  setLinkSent(false)
                }
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              readOnly={emailVerified}
            />
            {emailVerified ? (
              <View style={styles.verifiedRow}>
                <Icon name="checkmark-circle" size={18} color={PraaniTheme.primary} />
                <Text style={styles.verifiedText}>{C.verified}</Text>
              </View>
            ) : linkSent ? (
              <Text style={styles.inboxHint}>{C.checkInbox}</Text>
            ) : (
              <Text style={styles.verifyBody}>{C.verifyBody}</Text>
            )}
            <FormField
              label={C.fields.address}
              value={street}
              onChangeText={setStreet}
              multiline
              readOnly
            />
            {line2 ? (
              <FormField
                label={C.fields.addressLine2}
                value={line2}
                onChangeText={setLine2}
                readOnly
              />
            ) : null}
            <FormField label={C.fields.city} value={city} onChangeText={setCity} readOnly />
            <FormField label={C.fields.state} value={state} onChangeText={setState} readOnly />
            <FormField label={C.fields.pin} value={pin} onChangeText={setPin} readOnly />
            <FormField
              label={C.fields.employeeNumber}
              value={employeeCode}
              onChangeText={setEmployeeCode}
              autoCapitalize="characters"
              required
            />
          </FormSection>

          {canClaim ? (
            <FormSection title={C.sections.delivery}>
              <Text style={styles.shipHint}>{C.shipHint}</Text>
              <View style={styles.shipToggle}>
                <ShipChoice
                  label={C.shipSame}
                  selected={shipSame}
                  onPress={() => setShipSame(true)}
                />
                <ShipChoice
                  label={C.shipDifferent}
                  selected={!shipSame}
                  onPress={() => setShipSame(false)}
                />
              </View>

              {!shipSame ? (
                <View style={styles.shipFields}>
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
                </View>
              ) : null}
            </FormSection>
          ) : null}
        </>
      )}
    </StudioFormShell>
  )
}

function ShipChoice({
  label,
  selected,
  onPress,
}: {
  label: string
  selected: boolean
  onPress: () => void
}): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.choice, selected && styles.choiceOn]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <View style={[styles.radio, selected && styles.radioOn]} />
      <Text style={[styles.choiceText, selected && styles.choiceTextOn]}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  gate: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 28,
    paddingHorizontal: 8,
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
  product: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 20,
    alignItems: 'center',
  },
  productThumb: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: PraaniTheme.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productCopy: { flex: 1, gap: 2 },
  productName: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: PraaniTheme.ink,
  },
  productMeta: {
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
  spinner: { marginVertical: 24 },
  verifyBody: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.sub,
    marginBottom: 4,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  verifiedText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.primary,
  },
  inboxHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.sub,
    marginBottom: 8,
  },
  shipHint: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.sub,
    marginBottom: 10,
  },
  shipToggle: { gap: 8, marginBottom: 8 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
  },
  choiceOn: {
    borderColor: PraaniTheme.primary,
    backgroundColor: 'rgba(46, 94, 78, 0.06)',
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: PraaniTheme.muted,
  },
  radioOn: {
    borderColor: PraaniTheme.primary,
    backgroundColor: PraaniTheme.primary,
  },
  choiceText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  choiceTextOn: { fontFamily: HomeFonts.bold },
  shipFields: { marginTop: 8, gap: 0 },
  footer: { gap: 8 },
  formError: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.danger,
    textAlign: 'center',
  },
})
