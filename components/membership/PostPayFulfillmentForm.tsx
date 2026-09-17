import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { FormField, FormSection } from './FormPrimitives'
import { FormSelect } from './FormSelect'
import { INDIAN_STATE_OPTIONS } from '../../constants/IndianStates'
import { ProductCopy } from '../../constants/ProductCopy'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'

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

type Props = {
  values: PostPayFulfillmentValues
  errors: PostPayFulfillmentErrors
  onChange: <K extends keyof PostPayFulfillmentValues>(
    key: K,
    value: PostPayFulfillmentValues[K]
  ) => void
  /** Corporate plans collect org/email/employee + headphone shipping. */
  corporate?: boolean
}

/** Post-pay: receipt identity; corporate also claims Welcome Gift shipping. */
export function PostPayFulfillmentForm({
  values,
  errors,
  onChange,
  corporate = false,
}: Props): React.ReactElement {
  return (
    <View>
      <FormSection title={C.postPayReceiptSection}>
        {corporate ? (
          <>
            <FormField
              label={C.fields.organizationName}
              value={values.organizationName}
              onChangeText={(t) => onChange('organizationName', t)}
              autoCapitalize="words"
              required
              error={errors.organizationName}
            />
            <FormField
              label={C.fields.workEmail}
              value={values.workEmail}
              onChangeText={(t) => onChange('workEmail', t)}
              keyboardType="email-address"
              autoCapitalize="none"
              required
              error={errors.workEmail}
            />
            <FormField
              label={C.fields.employeeId}
              value={values.employeeId}
              onChangeText={(t) => onChange('employeeId', t)}
              autoCapitalize="characters"
              required
              error={errors.employeeId}
            />
          </>
        ) : null}
        <FormField
          label={C.fields.mobile}
          value={values.mobile}
          onChangeText={(t) => onChange('mobile', t)}
          keyboardType="phone-pad"
          required
          error={errors.mobile}
        />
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

      {corporate ? (
        <FormSection title={C.postPayShipSection}>
          <Text style={styles.shipHint}>{C.postPayShipHint}</Text>
          <View style={styles.shipToggle}>
            <ShipChoice
              label={C.postPayShipSame}
              selected={values.shipSame}
              onPress={() => onChange('shipSame', true)}
            />
            <ShipChoice
              label={C.postPayShipDifferent}
              selected={!values.shipSame}
              onPress={() => onChange('shipSame', false)}
            />
          </View>

          {!values.shipSame ? (
            <View style={styles.shipFields}>
              <FormField
                label={C.fields.fullName}
                value={values.shipName}
                onChangeText={(t) => onChange('shipName', t)}
                autoCapitalize="words"
                required
                error={errors.shipName}
              />
              <FormField
                label={C.fields.address}
                value={values.shipAddress}
                onChangeText={(t) => onChange('shipAddress', t)}
                multiline
                required
                error={errors.shipAddress}
              />
              <FormField
                label={C.fields.addressLine2}
                value={values.shipAddressLine2}
                onChangeText={(t) => onChange('shipAddressLine2', t)}
              />
              <FormField
                label={C.fields.city}
                value={values.shipCity}
                onChangeText={(t) => onChange('shipCity', t)}
                autoCapitalize="words"
                required
                error={errors.shipCity}
              />
              <FormSelect
                label={C.fields.state}
                value={values.shipState}
                options={INDIAN_STATE_OPTIONS}
                onChange={(v) => onChange('shipState', v)}
                placeholder={C.statePlaceholder}
                searchable
              />
              {errors.shipState ? <Text style={styles.fieldError}>{errors.shipState}</Text> : null}
              <FormField
                label={C.fields.pincode}
                value={values.shipPincode}
                onChangeText={(t) => onChange('shipPincode', t.replace(/\D/g, '').slice(0, 6))}
                keyboardType="number-pad"
                required
                error={errors.shipPincode}
              />
              <FormField
                label={C.fields.mobile}
                value={values.shipMobile}
                onChangeText={(t) => onChange('shipMobile', t.replace(/\D/g, '').slice(0, 10))}
                keyboardType="phone-pad"
                required
                error={errors.shipMobile}
                helper={C.postPayShipMobileHint}
              />
            </View>
          ) : null}
        </FormSection>
      ) : null}
    </View>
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
  shipHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.sub,
    marginBottom: 12,
  },
  shipToggle: {
    gap: 8,
    marginBottom: 8,
  },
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
  choiceTextOn: {
    fontFamily: HomeFonts.bold,
  },
  shipFields: {
    marginTop: 8,
  },
  fieldError: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: PraaniTheme.danger,
    marginTop: -8,
    marginBottom: 10,
  },
})
