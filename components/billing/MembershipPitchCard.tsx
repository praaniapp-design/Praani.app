import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'

const P = ProductCopy.profile

type Props = {
  onJoin: () => void
}

/**
 * Guest membership teaser — Moment craft, clear plan hierarchy.
 * Kit supports Soft Listening; continuity is the product reason.
 */
export function MembershipPitchCard({ onJoin }: Props): React.ReactElement {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onJoin}
      accessibilityRole="button"
      accessibilityLabel={`${P.pitchTitle}. ${P.pitchPromise}. ${P.joinCta}`}
    >
      <View style={styles.wash} pointerEvents="none" />
      <Text style={styles.eyebrow}>{P.membership}</Text>
      <Text style={styles.title}>{P.pitchTitle}</Text>
      <Text style={styles.promise}>{P.pitchPromise}</Text>

      <View style={styles.plans}>
        <View style={[styles.plan, styles.planFeatured]}>
          <View style={styles.planTop}>
            <Text style={styles.planName}>{P.pitchCorporateName}</Text>
            <View style={styles.priceRow}>
              <Text style={styles.planPrice}>{P.pitchCorporatePrice}</Text>
              <Text style={styles.planPeriod}>{P.pitchCorporatePeriod}</Text>
            </View>
          </View>
          <Text style={styles.kitLine}>{P.pitchCorporateKit}</Text>
        </View>

        <View style={styles.plan}>
          <View style={styles.planTop}>
            <Text style={styles.planNameMuted}>{P.pitchPublicName}</Text>
            <View style={styles.priceRow}>
              <Text style={styles.planPricePublic}>{P.pitchPublicPrice}</Text>
              <Text style={styles.planPeriodMuted}>{P.pitchPublicPeriod}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.ctaRow}>
        <Text style={styles.cta}>{P.joinCta}</Text>
        <Text style={styles.ctaArrow}>→</Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: PraaniTheme.radius.card,
    marginBottom: 22,
    backgroundColor: PraaniTheme.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.line,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    overflow: 'hidden',
    gap: 6,
    ...PraaniTheme.softCard,
    ...Platform.select({
      web: {
        boxShadow:
          '0 0 0 1px rgba(220,235,225,0.04), 0 18px 40px -28px rgba(220,235,225,0.28), inset 0 1px 0 rgba(238,243,238,0.06)',
        cursor: 'pointer',
      },
      default: {},
    }),
  },
  pressed: { opacity: 0.96 },
  wash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(232, 237, 233, 0.35)',
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: PraaniTheme.primary,
    marginBottom: 2,
  },
  title: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.45,
    color: PraaniTheme.ink,
  },
  promise: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.sub,
    marginBottom: 10,
  },
  plans: {
    gap: 10,
    marginTop: 2,
    marginBottom: 4,
  },
  plan: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.line,
    backgroundColor: 'rgba(238,243,238,0.06)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 6,
  },
  planFeatured: {
    borderColor: 'rgba(46, 94, 78, 0.28)',
    backgroundColor: 'rgba(238,243,238,0.06)',
    ...Platform.select({
      web: {
        boxShadow: 'inset 0 1px 0 rgba(238,243,238,0.06)',
      },
      default: {},
    }),
  },
  planTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
  },
  planName: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  planNameMuted: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.sub,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  planPrice: {
    fontFamily: NumericFonts.bold,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.4,
    color: PraaniTheme.ink,
  },
  planPricePublic: {
    fontFamily: NumericFonts.bold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
    color: PraaniTheme.ink,
  },
  planPeriod: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.sub,
  },
  planPeriodMuted: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.muted,
  },
  kitLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.primary,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: PraaniTheme.primary,
  },
  cta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  ctaArrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: 'rgba(238,243,238,0.06)',
  },
})
