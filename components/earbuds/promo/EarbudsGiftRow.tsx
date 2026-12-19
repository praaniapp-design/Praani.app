/** You tab: "1 gift waiting" row (corporate member, not claimed) or a gentle teaser (non-member). */
import React from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { PROMO_COPY, type EarbudsPromoState } from '../../../hooks/useEarbudsPromo'
import { GOLD, HERO_IMG, ps } from './promoStyles'

export function EarbudsGiftRow({
  state,
  onPress,
}: {
  state: EarbudsPromoState
  onPress: () => void
}): React.ReactElement | null {
  if (state === 'none') return null
  const claim = state === 'claim'
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      testID="profile-gift-row"
      style={({ pressed }) => [ps.card, s.row, pressed && { opacity: 0.9 }]}
    >
      <Image source={HERO_IMG} style={s.img} resizeMode="cover" accessibilityIgnoresInvertColors />
      <View style={{ flex: 1 }}>
        <View style={s.pill}>
          <View style={s.dot} />
          <Text style={s.pillT}>{claim ? '1 gift waiting' : 'Welcome gift'}</Text>
        </View>
        <Text style={[ps.headline, s.h]}>
          {claim ? 'Claim your Praani earbuds' : 'Praani earbuds'}
        </Text>
        <Text style={[ps.body, s.b]} numberOfLines={2}>
          {claim ? 'Tap to add your delivery details.' : `${PROMO_COPY.includedLine}.`}
        </Text>
      </View>
      <Text style={s.chev}>›</Text>
    </Pressable>
  )
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 14,
    marginTop: 16,
    marginBottom: 16,
  },
  img: { width: 76, height: 76, borderRadius: 18 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: GOLD },
  pillT: {
    color: GOLD,
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  h: { fontSize: 18, lineHeight: 23, marginTop: 4 },
  b: { fontSize: 12.5, lineHeight: 17, marginTop: 2 },
  chev: { color: GOLD, fontSize: 26, paddingRight: 4 },
})
