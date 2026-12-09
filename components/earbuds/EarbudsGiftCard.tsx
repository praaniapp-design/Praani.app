/** Premium gift-style card for the free Praani earbuds. No price is ever shown. Evergreen Night theme. */
import React from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { Image, Platform, StyleSheet, Text, View } from 'react-native'
import { HERO_IMG } from './promo/promoStyles'

type Props = {
  compact?: boolean
  line?: string
}

export function EarbudsGiftCard({
  compact,
  line = 'Delivered to your desk with the corporate employee plan.',
}: Props) {
  return (
    <View style={s.card} testID="earbuds-gift-card">
      <View style={s.glow} pointerEvents="none" />
      <View style={[s.art, { height: compact ? 124 : 146 }]}>
        <Image
          source={HERO_IMG}
          style={s.img}
          resizeMode="cover"
          accessibilityLabel="Praani earbuds and charging case"
        />
        <LinearGradient
          colors={['rgba(15,28,23,0)', 'rgba(15,28,23,1)']}
          style={s.fade}
          pointerEvents="none"
        />
      </View>
      <View style={s.tag} testID="earbuds-free-tag" accessibilityLabel="Free">
        <Text style={s.tagT}>Free</Text>
      </View>
      <View style={s.copyWrap}>
        <Text style={s.headline} accessibilityRole="header">
          Your Praani earbuds, on us
        </Text>
        <Text style={s.line}>{line}</Text>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  card: {
    alignItems: 'center',
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 16,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#0F1C17',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.35)',
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'radial-gradient(90% 70% at 50% 30%, #2E5E4E 0%, #14261F 60%, #0B1411 100%)',
          boxShadow: '0 24px 60px rgba(14,42,33,.45), inset 0 1px 0 rgba(255,255,255,.08)',
        } as object)
      : {}),
  },
  glow: {
    position: 'absolute',
    top: -50,
    alignSelf: 'center',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(159,208,176,.08)',
  },
  tag: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(233,201,139,.16)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.6)',
  },
  tagT: {
    color: '#E9C98B',
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
  },
  art: { width: '100%', marginBottom: 4, overflow: 'hidden' },
  copyWrap: { paddingHorizontal: 16, alignItems: 'center' },
  img: { width: '100%', height: '100%' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '40%' },
  headline: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 20,
    lineHeight: 26,
    color: '#EEF3EE',
    textAlign: 'center',
  },
  line: {
    marginTop: 4,
    fontFamily: 'Inter_400Regular',
    fontSize: 13.5,
    lineHeight: 19,
    color: '#9DB0A6',
    textAlign: 'center',
  },
})
