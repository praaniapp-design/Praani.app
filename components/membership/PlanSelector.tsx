import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import {
  MEMBERSHIP_CORPORATE_RUPEES,
  MEMBERSHIP_FULL_RUPEES,
  MEMBERSHIP_HEADPHONES_RUPEES,
} from '../../constants/MembershipPricing'
import type { MemberType } from '../../constants/MembershipPricing'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { Icon } from '../ui/Icon'

const C = ProductCopy.membership

type Props = {
  value: MemberType | null
  onChange: (type: MemberType) => void
  /** Compact cards for sheets */
  compact?: boolean
}

export function PlanSelector({ value, onChange, compact }: Props): React.ReactElement {
  const corporateSelected = value === 'corporate'
  const publicSelected = value === 'other'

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
        accessibilityLabel={`${C.planCorporateHeadline}. ₹${MEMBERSHIP_CORPORATE_RUPEES} ${C.planCorporatePeriod}. ${C.planDiscount}`}
      >
        <View style={styles.badgeRow}>
          <View style={styles.badgeCorporate}>
            <Text style={styles.badgeCorporateText}>{C.planCorporateBadge}</Text>
          </View>
          <Radio selected={corporateSelected} />
        </View>

        <Text style={[styles.planTitle, compact && styles.planTitleCompact]}>
          {C.planCorporateHeadline}
        </Text>

        <View style={styles.corporatePriceBlock}>
          <Text style={[styles.planPriceGreen, compact && styles.planPriceCompact]}>
            ₹{MEMBERSHIP_CORPORATE_RUPEES.toLocaleString('en-IN')}
          </Text>
          <View style={styles.listPriceCol}>
            <Text style={styles.listPrice}>₹{MEMBERSHIP_FULL_RUPEES.toLocaleString('en-IN')}</Text>
            <Text style={styles.periodUnder}>{C.planCorporatePeriod}</Text>
          </View>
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
            <Icon name="headset-outline" size={20} color={PraaniTheme.primary} />
            <Text style={styles.giftBarText}>
              {C.planCorporateGiftBanner.replace(
                '{worth}',
                `₹${MEMBERSHIP_HEADPHONES_RUPEES.toLocaleString('en-IN')}`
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
        accessibilityLabel={`${C.planStandard}. ₹${MEMBERSHIP_FULL_RUPEES} ${C.planPeriod}`}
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

        <Text style={[styles.publicPrice, compact && styles.publicPriceCompact]}>
          ₹{MEMBERSHIP_FULL_RUPEES.toLocaleString('en-IN')}
          <Text style={styles.publicPeriod}> {C.planPeriod}</Text>
        </Text>

        {publicSelected && !compact ? (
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
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    padding: 18,
  },
  planCompact: { padding: 14 },
  planFeatured: {
    borderColor: `${PraaniTheme.primary}55`,
    backgroundColor: '#F4F8F6',
  },
  planPublic: {
    backgroundColor: '#F3F4F6',
  },
  planSelected: {
    borderColor: PraaniTheme.primary,
    backgroundColor: PraaniTheme.primaryLight,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  badgeCorporate: {
    flexShrink: 1,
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
    backgroundColor: '#E5E7EB',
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
    marginBottom: 8,
  },
  planTitleCompact: { fontSize: 18, marginBottom: 4 },
  corporatePriceBlock: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  planPriceGreen: {
    fontFamily: HomeFonts.bold,
    fontSize: 34,
    color: PraaniTheme.primary,
    letterSpacing: -0.5,
    lineHeight: 40,
  },
  planPriceCompact: { fontSize: 24, lineHeight: 28 },
  listPriceCol: {
    paddingTop: 6,
  },
  listPrice: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.muted,
    textDecorationLine: 'line-through',
  },
  periodUnder: {
    marginTop: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: PraaniTheme.sub,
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
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: `${PraaniTheme.primary}33`,
  },
  giftBarText: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.ink,
  },
  publicPrice: {
    fontFamily: HomeFonts.bold,
    fontSize: 22,
    color: PraaniTheme.ink,
    letterSpacing: -0.3,
  },
  publicPriceCompact: { fontSize: 18 },
  publicPeriod: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.sub,
  },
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
  },
  radioOn: { borderColor: PraaniTheme.primary },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: PraaniTheme.primary,
  },
})
