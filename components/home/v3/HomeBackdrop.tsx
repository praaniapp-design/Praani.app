/**
 * Time-of-day painted backdrop behind the Home greeting and minute button. Morning, day, dusk or night art
 * (small progressive JPEGs, ~15-25 KB), faded into Evergreen Night, with one slow drifting light.
 * Reduced motion: the light stays still.
 */
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useRef } from 'react'
import { Animated, Easing, Image, Platform, StyleSheet, View } from 'react-native'
import { prefersReducedMotion } from '../../ds'

export const HOME_ART = {
  morning: require('../../../assets/images/home/morning.jpg'),
  day: require('../../../assets/images/home/day.jpg'),
  dusk: require('../../../assets/images/home/dusk.jpg'),
  night: require('../../../assets/images/home/night.jpg'),
}
export type Daypart = keyof typeof HOME_ART

export function daypart(d: Date): Daypart {
  const h = d.getHours()
  if (h >= 5 && h < 11) return 'morning'
  if (h >= 11 && h < 16) return 'day'
  if (h >= 16 && h < 19) return 'dusk'
  return 'night'
}

export function HomeBackdrop({ now }: { now: Date }) {
  const part = daypart(now)
  const fade = useRef(new Animated.Value(0)).current
  const drift = useRef(new Animated.Value(0)).current
  useEffect(() => {
    fade.setValue(0)
    Animated.timing(fade, {
      toValue: 1,
      duration: 1200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start()
  }, [part, fade])
  useEffect(() => {
    if (prefersReducedMotion()) return
    const l = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
          isInteraction: false,
        }),
      ])
    )
    l.start()
    return () => l.stop()
  }, [drift])
  const tx = drift.interpolate({ inputRange: [0, 1], outputRange: [-24, 24] })
  const op = drift.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.6] })
  const glow =
    part === 'morning' || part === 'dusk' ? 'rgba(233,201,139,0.22)' : 'rgba(143,209,168,0.18)'
  return (
    <View pointerEvents="none" style={s.wrap} testID={`home-backdrop-${part}`}>
      <Animated.View style={[FILL, { opacity: fade }]}>
        <Image
          source={HOME_ART[part]}
          style={[FILL, { opacity: part === 'night' ? 0.75 : 0.6 }]}
          resizeMode="cover"
        />
      </Animated.View>
      <Animated.View
        style={[
          s.glow,
          Platform.OS === 'web' ? s.glowWeb : null,
          { backgroundColor: glow, opacity: op, transform: [{ translateX: tx }] },
        ]}
      />
      <LinearGradient
        colors={['rgba(11,20,17,0.35)', 'rgba(11,20,17,0.15)', 'rgba(11,20,17,0.75)', '#0B1411']}
        locations={[0, 0.35, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  )
}

const FILL = { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' } as const

const s = StyleSheet.create({
  wrap: { position: 'absolute', top: -80, left: -24, right: -24, height: 520, overflow: 'hidden' },
  glow: { position: 'absolute', top: 40, left: '28%', width: 240, height: 240, borderRadius: 120 },
  glowWeb: { filter: 'blur(48px)' } as object,
})
