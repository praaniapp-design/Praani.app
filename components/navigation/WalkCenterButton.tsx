import { LinearGradient } from 'expo-linear-gradient'
import * as Haptics from 'expo-haptics'
import React, { useEffect } from 'react'
import { Platform, Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { Icon } from '../ui/Icon'

const SIZE = 64
const RING = 78

type Props = {
  onPress: () => void
}

/**
 * Raised center Walk action — liquid-glass FAB trend:
 * breathing glow rings, soft scale pulse, spring press.
 */
export function WalkCenterButton({ onPress }: Props): React.ReactElement {
  const breath = useSharedValue(0)
  const ringA = useSharedValue(0)
  const ringB = useSharedValue(0)
  const press = useSharedValue(1)

  useEffect(() => {
    breath.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    )
    ringA.value = withRepeat(
      withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) }),
      -1,
      false
    )
    ringB.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 600 }),
        withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) })
      ),
      -1,
      false
    )
  }, [breath, ringA, ringB])

  const coreStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: press.value * (1 + breath.value * 0.04) },
    ],
    shadowOpacity: 0.35 + breath.value * 0.25,
  }))

  const ringStyleA = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - ringA.value),
    transform: [{ scale: 0.85 + ringA.value * 0.55 }],
  }))

  const ringStyleB = useAnimatedStyle(() => ({
    opacity: 0.3 * (1 - ringB.value),
    transform: [{ scale: 0.9 + ringB.value * 0.65 }],
  }))

  const handlePressIn = () => {
    press.value = withSpring(0.92, { damping: 14, stiffness: 280 })
  }

  const handlePressOut = () => {
    press.value = withSpring(1, { damping: 12, stiffness: 220 })
  }

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    onPress()
  }

  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <Animated.View style={[styles.ring, ringStyleA]} pointerEvents="none" />
      <Animated.View style={[styles.ring, ringStyleB]} pointerEvents="none" />
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel="Start Walk session"
        style={styles.hit}
      >
        <Animated.View style={[styles.coreShadow, coreStyle]}>
          <LinearGradient
            colors={['#7AF0F3', '#5CE1E6', '#2A9B8A']}
            locations={[0, 0.45, 1]}
            start={{ x: 0.15, y: 0 }}
            end={{ x: 0.85, y: 1 }}
            style={styles.core}
          >
            <View style={styles.innerSheen} pointerEvents="none" />
            <Icon name="walk" size={30} color="#0A0B14" />
          </LinearGradient>
        </Animated.View>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    width: RING + 8,
    height: RING + 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -28,
  },
  ring: {
    position: 'absolute',
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: 1.5,
    borderColor: 'rgba(92, 225, 230, 0.55)',
  },
  hit: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  coreShadow: {
    borderRadius: SIZE / 2,
    ...Platform.select({
      ios: {
        shadowColor: '#5CE1E6',
        shadowOffset: { width: 0, height: 8 },
        shadowRadius: 16,
      },
      android: { elevation: 12 },
      web: {
        boxShadow: '0 10px 28px rgba(92, 225, 230, 0.45), 0 4px 12px rgba(0,0,0,0.35)',
      },
      default: {},
    }),
  },
  core: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
    overflow: 'hidden',
  },
  innerSheen: {
    position: 'absolute',
    top: 0,
    left: 8,
    right: 8,
    height: 22,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
})
