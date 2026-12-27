import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { catalogRupeesForPlan } from '../../constants/MembershipPricing'
import type { MemberType } from '../../constants/MembershipPricing'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'

const C = ProductCopy.membership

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

  return (
    <View
      style={[styles.plans, compact && styles.plansCompact]}
      accessibilityRole="radiogroup"
      accessibilityLabel={C.headline}
    >
      <PlanCard
        selected={corporateSelected}
        name={C.planCorporate}
        price={corporatePrice}
        period={C.planCorporatePeriod}
        note={`${C.planCorporateGiftTitle} · ${C.planCorporateGiftValue} · free with membership`}
        onPress={() => onChange('corporate')}
      />
      <PlanCard
        selected={publicSelected}
        name={C.planStandard}
        price={publicPrice}
        period={C.planStandardBullets[1]}
        onPress={() => onChange('other')}
      />
    </View>
  )
}

function PlanCard({
  selected,
  name,
  price,
  period,
  note,
  onPress,
}: {
  selected: boolean
  name: string
  price: number
  period: string
  note?: string
  onPress: () => void
}): React.ReactElement {
  const label = note
    ? `${name}. ₹${inr(price)} ${period}. ${note}`
    : `${name}. ₹${inr(price)} ${period}`
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardOn,
        pressed && styles.pressed,
        Platform.OS === 'web' && styles.pointer,
      ]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      aria-checked={selected}
      accessibilityLabel={label}
    >
      <View style={styles.copy}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.price} maxFontSizeMultiplier={1.3}>
          ₹{inr(price)}
        </Text>
        <Text style={styles.period}>{period}</Text>
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
      <Radio selected={selected} />
    </Pressable>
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
  plans: { gap: 12, marginBottom: PraaniTheme.spacing.lg, width: '100%' },
  plansCompact: { gap: 10 },
  pointer: { cursor: 'pointer' },
  pressed: { opacity: 0.94 },
  card: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardOn: {
    borderColor: PraaniTheme.primary,
  },
  copy: { flex: 1, gap: 2 },
  name: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.sub,
  },
  price: {
    fontFamily: NumericFonts.bold,
    fontSize: 32,
    lineHeight: 38,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
  },
  period: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.ink,
  },
  note: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.primary,
    marginTop: 2,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: {
    borderColor: PraaniTheme.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: PraaniTheme.primary,
  },
})
