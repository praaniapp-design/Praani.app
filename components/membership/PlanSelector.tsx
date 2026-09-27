import React from 'react'
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native'
import {
  catalogRupeesForPlan,
  corporateCompareAtRupees,
  corporateSavingsRupees,
} from '../../constants/MembershipPricing'
import type { MemberType } from '../../constants/MembershipPricing'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { ProductCopy } from '../../constants/ProductCopy'

const C = ProductCopy.membership
const CORPORATE_ART = require('../../assets/images/membership/plan-corporate.png')
const PUBLIC_ART = require('../../assets/images/membership/plan-public.png')
const CORPORATE_RATIO = 1200 / 445
const PUBLIC_RATIO = 1200 / 298

type Props = {
  value: MemberType | null
  onChange: (type: MemberType) => void
  /** Compact cards for sheets */
  compact?: boolean
}

function inr(n: number): string {
  return n.toLocaleString('en-IN')
}

export function PlanSelector({ value, onChange, compact }: Props): React.ReactElement {
  const corporateSelected = value === 'corporate'
  const publicSelected = value === 'other'
  const corporatePrice = catalogRupeesForPlan('annual_corporate')
  const publicPrice = catalogRupeesForPlan('annual_full')
  const compareAt = corporateCompareAtRupees()
  const savings = corporateSavingsRupees()

  return (
    <View
      style={[styles.plans, compact && styles.plansCompact]}
      accessibilityRole="radiogroup"
      accessibilityLabel={C.headline}
    >
      <Pressable
        style={({ pressed }) => [
          styles.card,
          corporateSelected && styles.cardOn,
          pressed && styles.pressed,
          Platform.OS === 'web' && styles.pointer,
        ]}
        onPress={() => onChange('corporate')}
        accessibilityRole="radio"
        accessibilityState={{ selected: corporateSelected }}
        accessibilityLabel={`${C.planCorporateHeadline}. ₹${inr(corporatePrice)} ${
          C.planPricePeriod
        }, was ₹${inr(compareAt)}. ${C.planCorporateSave.replace('{n}', inr(savings))}`}
      >
        <View style={[styles.frame, { aspectRatio: CORPORATE_RATIO }]}>
          <Image
            source={CORPORATE_ART}
            style={styles.art}
            resizeMode="contain"
            accessibilityElementsHidden
          />
        </View>
        <Radio selected={corporateSelected} />
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.card,
          publicSelected && styles.cardOn,
          pressed && styles.pressed,
          Platform.OS === 'web' && styles.pointer,
        ]}
        onPress={() => onChange('other')}
        accessibilityRole="radio"
        accessibilityState={{ selected: publicSelected }}
        accessibilityLabel={`${C.planStandard}. ₹${inr(publicPrice)} ${C.planPricePeriod}`}
      >
        <View style={[styles.frame, { aspectRatio: PUBLIC_RATIO }]}>
          <Image
            source={PUBLIC_ART}
            style={styles.art}
            resizeMode="contain"
            accessibilityElementsHidden
          />
        </View>
        <Radio selected={publicSelected} />
      </Pressable>
    </View>
  )
}

function Radio({ selected }: { selected: boolean }): React.ReactElement {
  return (
    <View style={[styles.radio, selected && styles.radioOn]} accessibilityElementsHidden>
      {selected ? <View style={styles.radioDot} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  plans: { gap: 14, marginBottom: PraaniTheme.spacing.lg, width: '100%' },
  plansCompact: { gap: 10 },
  pointer: { cursor: 'pointer' },
  pressed: { opacity: 0.94 },
  card: {
    width: '100%',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
    position: 'relative',
  },
  cardOn: {
    borderColor: PraaniTheme.primary,
  },
  frame: {
    width: '100%',
  },
  art: {
    width: '100%',
    height: '100%',
  },
  radio: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#C5CDC8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  radioOn: {
    borderColor: PraaniTheme.primary,
    backgroundColor: PraaniTheme.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
})
