import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import {
  MEMBERSHIP_CORPORATE_RUPEES,
  MEMBERSHIP_FULL_RUPEES,
} from '../../constants/MembershipPricing'
import type { MemberType } from '../../constants/MembershipPricing'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'

const C = ProductCopy.membership

type Props = {
  value: MemberType | null
  onChange: (type: MemberType) => void
  /** Compact cards for sheets */
  compact?: boolean
}

export function PlanSelector({ value, onChange, compact }: Props): React.ReactElement {
  return (
    <View style={[styles.plans, compact && styles.plansCompact]}>
      <PlanCard
        selected={value === 'corporate'}
        tag={C.planCorporateTag}
        title={C.planCorporate}
        listPrice={MEMBERSHIP_FULL_RUPEES}
        price={MEMBERSHIP_CORPORATE_RUPEES}
        discountLabel={C.planDiscount}
        onPress={() => onChange('corporate')}
        compact={compact}
      />
      <PlanCard
        selected={value === 'other'}
        tag={C.planStandardTag}
        title={C.planStandard}
        price={MEMBERSHIP_FULL_RUPEES}
        onPress={() => onChange('other')}
        compact={compact}
      />
    </View>
  )
}

function PlanCard({
  selected,
  tag,
  title,
  listPrice,
  price,
  discountLabel,
  onPress,
  compact,
}: {
  selected: boolean
  tag: string
  title: string
  listPrice?: number
  price: number
  discountLabel?: string
  onPress: () => void
  compact?: boolean
}) {
  return (
    <Pressable
      style={[styles.plan, compact && styles.planCompact, selected && styles.planSelected]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <View style={styles.planTop}>
        <Text style={styles.planTag}>{tag}</Text>
        {discountLabel ? (
          <View style={styles.discountPill}>
            <Text style={styles.discountText}>{discountLabel}</Text>
          </View>
        ) : null}
      </View>
      <Text style={[styles.planTitle, compact && styles.planTitleCompact]}>{title}</Text>
      <View style={styles.priceRow}>
        {listPrice != null && listPrice > price ? (
          <Text style={styles.listPrice}>₹{listPrice.toLocaleString('en-IN')}</Text>
        ) : null}
        <Text style={[styles.planPrice, compact && styles.planPriceCompact]}>
          ₹{price.toLocaleString('en-IN')}
        </Text>
        <Text style={styles.planPeriod}>{C.planPeriod}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  plans: { gap: PraaniTheme.spacing.md, marginBottom: PraaniTheme.spacing.lg },
  plansCompact: { gap: PraaniTheme.spacing.sm },
  plan: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    padding: 18,
    paddingRight: 48,
    position: 'relative',
  },
  planCompact: { padding: 14, paddingRight: 40 },
  planSelected: {
    borderColor: PraaniTheme.primary,
    backgroundColor: PraaniTheme.primaryLight,
  },
  planTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  planTag: {
    fontFamily: HomeFonts.bold,
    fontSize: PraaniTheme.type.caption.fontSize,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: PraaniTheme.sub,
  },
  discountPill: {
    backgroundColor: PraaniTheme.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  discountText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    color: '#fff',
  },
  planTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: PraaniTheme.ink,
    letterSpacing: -0.3,
  },
  planTitleCompact: { fontSize: 18 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 6,
  },
  listPrice: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.muted,
    textDecorationLine: 'line-through',
  },
  planPrice: {
    fontFamily: HomeFonts.bold,
    fontSize: 28,
    color: PraaniTheme.ink,
  },
  planPriceCompact: { fontSize: 22 },
  planPeriod: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.sub,
  },
  radio: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -11,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: PraaniTheme.primary },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: PraaniTheme.primary,
  },
})
