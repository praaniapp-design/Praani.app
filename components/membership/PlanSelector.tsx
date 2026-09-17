import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import {
  MEMBERSHIP_HEADPHONES_RUPEES,
  catalogRupeesForPlan,
  corporateCompareAtRupees,
  corporateSavingsRupees,
} from '../../constants/MembershipPricing'
import type { MemberType } from '../../constants/MembershipPricing'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { Icon } from '../ui/Icon'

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
  const compareAt = corporateCompareAtRupees()
  const savings = corporateSavingsRupees()

  return (
    <View style={[styles.plans, compact && styles.plansCompact]}>
      <Pressable
        style={[
          styles.plan,
          styles.planFeatured,
          compact && styles.planCompact,
          corporateSelected && styles.planSelected,
        ]}
        onPress={() => onChange('corporate')}
        accessibilityRole="radio"
        accessibilityState={{ selected: corporateSelected }}
        accessibilityLabel={`${C.planCorporateHeadline}. ₹${inr(corporatePrice)} ${
          C.planCorporatePeriod
        }, was ₹${inr(compareAt)}. ${C.planCorporateSave.replace('{n}', inr(savings))}`}
      >
        <View style={styles.badgeRow}>
          <View style={styles.badgeCluster}>
            <View style={styles.badgeRecommended}>
              <Text style={styles.badgeRecommendedText}>{C.planCorporateRecommended}</Text>
            </View>
            <View style={styles.badgeCorporate}>
              <Text style={styles.badgeCorporateText}>{C.planCorporateBadge}</Text>
            </View>
          </View>
          <Radio selected={corporateSelected} />
        </View>

        <Text style={[styles.planTitle, compact && styles.planTitleCompact]}>
          {C.planCorporateHeadline}
        </Text>

        <View style={styles.priceStack}>
          <Text style={styles.compareAt}>₹{inr(compareAt)}</Text>
          <View style={styles.saleRow}>
            <Text style={[styles.salePrice, compact && styles.salePriceCompact]}>
              ₹{inr(corporatePrice)}
            </Text>
            <Text style={styles.periodBeside}>{C.planCorporatePeriod}</Text>
          </View>
          {!compact ? (
            <View style={styles.saveChip}>
              <Text style={styles.saveChipText}>
                {C.planCorporateSave.replace('{n}', inr(savings))}
              </Text>
            </View>
          ) : null}
        </View>

        {!compact ? (
          <View style={styles.bullets}>
            {C.planCorporateBullets.map((line) => (
              <Bullet key={line} text={line} />
            ))}
          </View>
        ) : null}

        {!compact ? (
          <View style={styles.giftBar}>
            <View style={styles.giftIconWrap}>
              <Icon name="headset-outline" size={20} color={PraaniTheme.primary} />
            </View>
            <Text style={styles.giftBarText}>
              {C.planCorporateGiftBanner.replace(
                '{worth}',
                `₹${inr(MEMBERSHIP_HEADPHONES_RUPEES)}`
              )}
            </Text>
          </View>
        ) : null}
      </Pressable>

      <Pressable
        style={[
          styles.plan,
          styles.planPublic,
          compact && styles.planCompact,
          publicSelected && styles.planSelected,
        ]}
        onPress={() => onChange('other')}
        accessibilityRole="radio"
        accessibilityState={{ selected: publicSelected }}
        accessibilityLabel={`${C.planStandard}. ₹${inr(publicPrice)} ${C.planPeriod}`}
      >
        <View style={styles.badgeRow}>
          <View style={[styles.badgePublic, publicSelected && styles.badgePublicOn]}>
            <Text style={[styles.badgePublicText, publicSelected && styles.badgePublicTextOn]}>
              {C.planStandardTag}
            </Text>
          </View>
          <Radio selected={publicSelected} />
        </View>

        <Text style={[styles.planTitle, compact && styles.planTitleCompact]}>{C.planStandard}</Text>

        <View style={styles.priceStack}>
          <View style={styles.saleRow}>
            <Text style={[styles.publicPrice, compact && styles.publicPriceCompact]}>
              ₹{inr(publicPrice)}
            </Text>
            <Text style={styles.periodBeside}>{C.planPeriod.trim()}</Text>
          </View>
        </View>

        {!compact ? (
          <View style={styles.bullets}>
            {C.planStandardBullets.map((line) => (
              <Bullet key={line} text={line} />
            ))}
          </View>
        ) : (
          <Text style={styles.includes}>{C.planStandardIncludes}</Text>
        )}
      </Pressable>
    </View>
  )
}

function Bullet({ text }: { text: string }): React.ReactElement {
  return (
    <View style={styles.bulletRow}>
      <Icon name="checkmark-circle" size={18} color={PraaniTheme.primary} />
      <Text style={styles.bulletText}>{text}</Text>
    </View>
  )
}

function Radio({ selected }: { selected: boolean }): React.ReactElement {
  return (
    <View style={[styles.radio, selected && styles.radioOn]}>
      {selected ? <View style={styles.radioDot} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  plans: { gap: PraaniTheme.spacing.md, marginBottom: PraaniTheme.spacing.lg },
  plansCompact: { gap: PraaniTheme.spacing.sm },
  plan: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    padding: 18,
  },
  planCompact: { padding: 14 },
  planFeatured: {
    borderColor: `${PraaniTheme.primary}66`,
    backgroundColor: '#F2F7F4',
    ...PraaniTheme.shadowCard,
  },
  planPublic: {
    backgroundColor: '#FFFFFF',
  },
  planSelected: {
    borderColor: PraaniTheme.primary,
    backgroundColor: PraaniTheme.primaryLight,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  badgeCluster: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badgeRecommended: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: HomeStudioTheme.accentLine,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeRecommendedText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 0.5,
    color: PraaniTheme.primary,
    textTransform: 'uppercase',
  },
  badgeCorporate: {
    backgroundColor: PraaniTheme.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeCorporateText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 0.4,
    color: '#fff',
    textTransform: 'uppercase',
  },
  badgePublic: {
    backgroundColor: '#E8EAE9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgePublicOn: {
    backgroundColor: PraaniTheme.primary,
  },
  badgePublicText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 0.4,
    color: PraaniTheme.sub,
    textTransform: 'uppercase',
  },
  badgePublicTextOn: {
    color: '#fff',
  },
  planTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: PraaniTheme.ink,
    letterSpacing: -0.3,
    marginBottom: 10,
  },
  planTitleCompact: { fontSize: 18, marginBottom: 6 },
  priceStack: {
    gap: 4,
  },
  compareAt: {
    fontFamily: NumericFonts.medium,
    fontSize: 16,
    lineHeight: 20,
    color: PraaniTheme.muted,
    textDecorationLine: 'line-through',
    letterSpacing: 0.2,
  },
  saleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 8,
  },
  salePrice: {
    fontFamily: NumericFonts.bold,
    fontSize: 36,
    lineHeight: 42,
    color: PraaniTheme.primary,
    letterSpacing: -0.8,
  },
  salePriceCompact: { fontSize: 26, lineHeight: 30 },
  periodBeside: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.sub,
    paddingBottom: 4,
  },
  saveChip: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: PraaniTheme.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  saveChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  bullets: {
    marginTop: 14,
    gap: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bulletText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
  giftBar: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: `${PraaniTheme.primary}33`,
  },
  giftIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: HomeStudioTheme.accentWash,
    alignItems: 'center',
    justifyContent: 'center',
  },
  giftBarText: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.ink,
  },
  publicPrice: {
    fontFamily: NumericFonts.bold,
    fontSize: 32,
    lineHeight: 38,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
  },
  publicPriceCompact: { fontSize: 24, lineHeight: 28 },
  includes: {
    marginTop: 8,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.sub,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginTop: 2,
  },
  radioOn: { borderColor: PraaniTheme.primary },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: PraaniTheme.primary,
  },
})
