import React, { useEffect, useRef, useState } from 'react'
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import Theme from '../../constants/theme'
import {
  markHeadphonesGateSeen,
  readHeadphonesGate,
  shouldShowHeadphonesGate,
} from '../../services/headphonesGate'
import { Atmosphere } from './Screen'
import { Button } from './Button'
import { PressScale } from './Pressable'
import { Text } from './Text'
import { prefersReducedMotion } from './motion'

const C = Theme.color
const native = Platform.OS !== 'web'

function EarbudsIcon() {
  const v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (prefersReducedMotion()) return
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: native,
        }),
        Animated.timing(v, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: native,
        }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [v])
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] })
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] })
  return (
    <View style={s.iconWrap} accessible accessibilityLabel="Earbuds">
      <Animated.View style={[s.halo, { opacity, transform: [{ scale }] }]} />
      <Svg width={44} height={44} viewBox="0 0 44 44">
        <Circle
          cx={22}
          cy={22}
          r={21}
          stroke={C.accent}
          strokeOpacity={0.35}
          strokeWidth={1}
          fill="none"
        />
        {/* two buds */}
        <Path
          d="M15 13a4 4 0 0 1 4 4v6a3 3 0 0 1-3 3v5.5a1.5 1.5 0 0 1-3 0V25a4 4 0 0 1-1-2.6V17a4 4 0 0 1 3-4z"
          fill={C.accent}
        />
        <Path
          d="M29 13a4 4 0 0 0-4 4v6a3 3 0 0 0 3 3v5.5a1.5 1.5 0 0 0 3 0V25a4 4 0 0 0 1-2.6V17a4 4 0 0 0-3-4z"
          fill={C.accent}
          fillOpacity={0.7}
        />
      </Svg>
    </View>
  )
}

/** The calm pre-session screen. One headline, one line, one primary action. */
export function HeadphonesGateScreen({
  onContinue,
  onSkip,
  onNever,
}: {
  onContinue: () => void
  onSkip: () => void
  onNever: () => void
}) {
  return (
    <View style={s.root} testID="headphones-gate">
      <Atmosphere />
      <View style={s.body}>
        <EarbudsIcon />
        <Text variant="display" style={s.center}>
          Put your earbuds in
        </Text>
        <Text tone="secondary" style={s.center}>
          Guided audio sounds best up close.
        </Text>
      </View>
      <View style={s.foot}>
        <Button
          label="Start"
          onPress={onContinue}
          testID="headphones-start"
          style={{ alignSelf: 'stretch' }}
        />
        <View style={s.links}>
          <PressScale onPress={onSkip} testID="headphones-skip" accessibilityLabel="Skip">
            <Text variant="caption" tone="secondary">
              Skip
            </Text>
          </PressScale>
          <Text variant="caption" tone="secondary">
            ·
          </Text>
          <PressScale
            onPress={onNever}
            testID="headphones-never"
            accessibilityLabel="Don't show again"
          >
            <Text variant="caption" tone="secondary">
              Don't show again
            </Text>
          </PressScale>
        </View>
      </View>
    </View>
  )
}

/** Wrap a voice-guided session screen: shows the gate at most once a day, never again after opt-out. */
export function withHeadphonesGate<P extends object>(Inner: React.ComponentType<P>) {
  function Gated(props: P) {
    const [phase, setPhase] = useState<'loading' | 'gate' | 'go'>('loading')
    useEffect(() => {
      let live = true
      readHeadphonesGate().then((st) => {
        if (live) setPhase(shouldShowHeadphonesGate(st) ? 'gate' : 'go')
      })
      return () => {
        live = false
      }
    }, [])
    if (phase === 'loading')
      return (
        <View style={s.root}>
          <Atmosphere />
        </View>
      )
    if (phase === 'gate') {
      const go = (optOut = false) => {
        markHeadphonesGateSeen({ optOut })
        setPhase('go')
      }
      return (
        <HeadphonesGateScreen
          onContinue={() => go()}
          onSkip={() => go()}
          onNever={() => go(true)}
        />
      )
    }
    return <Inner {...props} />
  }
  Gated.displayName = `withHeadphonesGate(${Inner.displayName || Inner.name || 'Screen'})`
  return Gated
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 24 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  center: { textAlign: 'center' },
  foot: { paddingBottom: 40, gap: 18 },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 },
  iconWrap: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  halo: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: C.accent,
  },
})
