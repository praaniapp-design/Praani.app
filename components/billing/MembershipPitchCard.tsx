import React from 'react'
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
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
        source={require('../../assets/images/home/meditate-practice-bright.webp')}
        style={styles.art}
        resizeMode="cover"
      />
      <View style={styles.body}>
        <Text style={styles.title}>{P.pitchTitle}</Text>
        <Text style={styles.promise}>{P.pitchPromise}</Text>

        <View style={styles.ctaRow}>
          <Text style={styles.cta}>{P.joinCta}</Text>
          <Text style={styles.ctaArrow}>→</Text>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  art: { width: '100%', height: 140 },
  body: { padding: 18, gap: 6 },
  card: {
    borderRadius: PraaniTheme.radius.card,
    marginBottom: 22,
    backgroundColor: PraaniTheme.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.line,
    overflow: 'hidden',
    ...PraaniTheme.softCard,
    ...Platform.select({
      web: {
        boxShadow: '0 1px 2px rgba(16,48,36,.05), 0 6px 20px rgba(16,48,36,.05)',
        cursor: 'pointer',
      },
      default: {},
    }),
  },
  pressed: { opacity: 0.96 },
  title: {
    fontFamily: DisplayFonts.regular,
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
    color: '#FFFFFF',
  },
})
