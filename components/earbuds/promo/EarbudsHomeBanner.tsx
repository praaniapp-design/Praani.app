/** Home hero banner: offer for non-members, "Claim your earbuds" for corporate members not yet claimed. */
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useRef } from 'react'
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { useReducedMotion } from '../../../moment/hooks/useReducedMotion'
import { PROMO_COPY, type EarbudsPromoState } from '../../../hooks/useEarbudsPromo'
import { HERO_IMG, ps } from './promoStyles'

export function EarbudsHomeBanner({
  state,
  onJoin,
  onClaim,
}: {
  state: EarbudsPromoState
  onJoin: () => void
  onClaim: () => void
}): React.ReactElement | null {
  const reduced = useReducedMotion()
  const x = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduced || state === 'none') return
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(x, {
          toValue: 1,
          duration: 2400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(3600),
        Animated.timing(x, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [reduced, state, x])
  if (state === 'none') return null
  const claim = state === 'claim'
  const tx = x.interpolate({ inputRange: [0, 1], outputRange: [-260, 520] })
  return (
    <Pressable
      onPress={claim ? onClaim : onJoin}
      accessibilityRole="button"
      accessibilityLabel={
        claim
          ? 'Claim your Praani earbuds'
          : 'Praani earbuds, free with the corporate employee plan. See membership'
      }
      testID={claim ? 'home-earbuds-claim' : 'home-earbuds-banner'}
      style={({ pressed }) => [ps.card, s.wrap, pressed && { opacity: 0.92 }]}
    >
      <Image source={HERO_IMG} style={s.img} resizeMode="cover" accessibilityIgnoresInvertColors />
      <LinearGradient
        colors={['rgba(11,20,17,.96)', 'rgba(11,20,17,.82)', 'rgba(11,20,17,0)']}
        locations={[0, 0.45, 0.8]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {!reduced ? (
        <Animated.View
          pointerEvents="none"
          style={[s.shine, { transform: [{ translateX: tx }, { rotate: '18deg' }] }]}
        >
          <LinearGradient
            colors={['rgba(233,201,139,0)', 'rgba(233,201,139,.22)', 'rgba(233,201,139,0)']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ) : null}
      <View style={s.copy}>
        <Text style={ps.eyebrow}>{claim ? '1 gift waiting' : 'Your welcome gift'}</Text>
        <Text style={[ps.headline, s.h]}>
          {claim ? 'Claim your Praani earbuds' : 'Your Praani earbuds are waiting'}
        </Text>
        <Text style={[ps.body, s.b]}>
          {claim
            ? 'Included with your membership. Tell us where to deliver.'
            : `${PROMO_COPY.includedLine} · ${PROMO_COPY.priceLine}`}
        </Text>
        <View style={[ps.cta, s.cta]}>
          <Text style={ps.ctaT}>{claim ? 'Claim now' : 'See what’s included'}</Text>
        </View>
      </View>
    </Pressable>
  )
}

const s = StyleSheet.create({
  wrap: { minHeight: 200, justifyContent: 'center' },
  img: { position: 'absolute', right: -40, top: 0, bottom: 0, width: '78%', height: '100%' },
  shine: { position: 'absolute', top: -40, bottom: -40, width: 90 },
  copy: { padding: 20, maxWidth: '64%' },
  h: { fontSize: 22, lineHeight: 27, marginTop: 8 },
  b: { marginTop: 8, fontSize: 13, lineHeight: 18 },
  cta: { marginTop: 14, paddingVertical: 10, paddingHorizontal: 16 },
})
