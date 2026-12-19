/** Soft card after a Breathe / Reset session for non-members. Dismissable. */
import React, { useState } from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { PROMO_COPY } from '../../../hooks/useEarbudsPromo'
import { HERO_IMG, INK, ps } from './promoStyles'

export function EarbudsAfterSessionCard({
  onJoin,
  style,
}: {
  onJoin: () => void
  style?: object
}): React.ReactElement | null {
  const [gone, setGone] = useState(false)
  if (gone) return null
  return (
    <View style={[ps.card, s.card, style]} testID="earbuds-after-session">
      <Image source={HERO_IMG} style={s.img} resizeMode="cover" accessibilityIgnoresInvertColors />
      <Pressable
        onPress={() => setGone(true)}
        style={s.close}
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        hitSlop={10}
        testID="earbuds-after-session-dismiss"
      >
        <Text style={s.closeT}>✕</Text>
      </Pressable>
      <View style={s.copy}>
        <Text style={ps.eyebrow}>That felt good</Text>
        <Text style={[ps.headline, s.h]}>Listen better with your own Praani earbuds</Text>
        <Text style={[ps.body, s.b]}>
          {PROMO_COPY.includedLine} · {PROMO_COPY.priceLine}
        </Text>
        <Pressable
          onPress={onJoin}
          style={[ps.cta, s.cta]}
          accessibilityRole="button"
          testID="earbuds-after-session-cta"
        >
          <Text style={ps.ctaT}>See what’s included</Text>
        </Pressable>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  card: { width: '100%', maxWidth: 440, alignSelf: 'center', flexDirection: 'row' },
  img: { width: 92, height: 92, borderRadius: 18, marginLeft: 14, marginTop: 16 },
  close: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(243,239,230,.08)',
    zIndex: 2,
  },
  closeT: { color: INK, fontSize: 12 },
  copy: { flex: 1, padding: 14, paddingRight: 34, alignItems: 'flex-start' },
  h: { fontSize: 17, lineHeight: 22, marginTop: 4, textAlign: 'left' },
  b: { marginTop: 4, fontSize: 12, lineHeight: 16, textAlign: 'left' },
  cta: { marginTop: 10, paddingVertical: 8, paddingHorizontal: 14 },
})
