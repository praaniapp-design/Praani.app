import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { FormField, FormSection } from './FormPrimitives'
import { FormSelect } from './FormSelect'
import { INDIAN_STATE_OPTIONS } from '../../constants/IndianStates'
import { ProductCopy } from '../../constants/ProductCopy'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { formatIndianMobile, isValidIndianMobile } from '../../services/billing/indianPhone'

const C = ProductCopy.membership

export type PostPayFulfillmentValues = {
  organizationName: string
  workEmail: string
  employeeId: string
  mobile: string
  address: string
  addressLine2: string
  city: string
  state: string
  pincode: string
  shipSame: boolean
  shipName: string
  shipAddress: string
  shipAddressLine2: string
  shipCity: string
  shipState: string
  shipPincode: string
  shipMobile: string
}

export type PostPayFulfillmentErrors = Partial<Record<keyof PostPayFulfillmentValues, string>>

export type PostPayIdentity = {
  fullName: string
  mobile: string
  organizationName?: string
  workEmail?: string
}

type Props = {
  values: PostPayFulfillmentValues
  errors: PostPayFulfillmentErrors
  onChange: <K extends keyof PostPayFulfillmentValues>(
    key: K,
    value: PostPayFulfillmentValues[K]
  ) => void
  /** Known from join / profile — shown read-only; only address is collected. */
  identity: PostPayIdentity
  corporate?: boolean
}

/** Post-pay: address only. Identity (name, mobile, org, email) is already known. */
export function PostPayFulfillmentForm({
  values,
  errors,
  onChange,
  identity,
  corporate = false,
}: Props): React.ReactElement {
  return (
    <View>
      <FormSection title={C.postPayAccountSection}>
        <View style={styles.identityCard}>
          {identity.fullName.trim() ? (
            <IdentityRow label={C.fields.name} value={identity.fullName.trim()} />
          ) : null}
          {isValidIndianMobile(identity.mobile) ? (
            <IdentityRow
              label={C.fields.verifiedMobile}
              value={formatIndianMobile(identity.mobile)}
            />
          ) : null}
          {corporate && identity.organizationName?.trim() ? (
            <IdentityRow
              label={C.fields.organizationName}
              value={identity.organizationName.trim()}
            />
          ) : null}
          {corporate && identity.workEmail?.trim() ? (
            <IdentityRow label={C.fields.workEmail} value={identity.workEmail.trim()} />
          ) : null}
        </View>
      </FormSection>

      <FormSection title={C.postPayReceiptSection}>
        <Text style={styles.addressHint}>{C.postPayAddressHint}</Text>
        <FormField
          label={C.fields.address}
          value={values.address}
          onChangeText={(t) => onChange('address', t)}
          multiline
          required
          error={errors.address}
        />
        <FormField
          label={C.fields.addressLine2}
          value={values.addressLine2}
          onChangeText={(t) => onChange('addressLine2', t)}
          error={errors.addressLine2}
        />
        <FormField
          label={C.fields.city}
          value={values.city}
          onChangeText={(t) => onChange('city', t)}
          autoCapitalize="words"
          required
          error={errors.city}
        />
        <FormSelect
          label={C.fields.state}
          value={values.state}
          options={INDIAN_STATE_OPTIONS}
          onChange={(v) => onChange('state', v)}
          placeholder={C.statePlaceholder}
          searchable
        />
        {errors.state ? <Text style={styles.fieldError}>{errors.state}</Text> : null}
        <FormField
          label={C.fields.pincode}
          value={values.pincode}
          onChangeText={(t) => onChange('pincode', t.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          required
          error={errors.pincode}
        />
      </FormSection>
    </View>
  )
}

function IdentityRow({ label, value }: { label: string; value: string }): React.ReactElement {
  return (
    <View style={styles.identityRow}>
      <Text style={styles.identityLabel}>{label}</Text>
      <Text style={styles.identityValue}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  identityCard: {
    gap: 12,
    paddingVertical: 4,
  },
  identityRow: { gap: 2 },
  identityLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: PraaniTheme.muted,
  },
  identityValue: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  addressHint: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    lineHeight: 18,
    color: PraaniTheme.sub,
    marginBottom: 10,
  },
  fieldError: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.danger,
    marginTop: -8,
    marginBottom: 10,
  },
})
