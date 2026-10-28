import React from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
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
      <Image
        source={require('../../assets/images/sounds/river.jpg')}
        style={styles.art}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['rgba(20,35,29,0.97)', 'rgba(20,35,29,0.86)', 'rgba(20,35,29,0.35)']}
        locations={[0, 0.55, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={styles.wash} pointerEvents="none" />
      <Text style={styles.title}>{P.pitchTitle}</Text>
      <Text style={styles.promise}>{P.pitchPromise}</Text>

      <View style={styles.ctaRow}>
        <Text style={styles.cta}>{P.joinCta}</Text>
        <Text style={styles.ctaArrow}>→</Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  art: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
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
    backgroundColor: 'rgba(238,243,238,0.04)',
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
    borderColor: 'rgba(143,209,168,0.28)',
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
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  planPeriodMuted: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.muted,
  },
  kitLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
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
    color: '#0B1411',
  },
  ctaArrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#0B1411',
  },
})
