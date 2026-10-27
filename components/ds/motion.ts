import { useEffect, useRef } from 'react'
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native'
import Theme from '../../constants/theme'

const native = Platform.OS !== 'web'
export const easeOut = Easing.bezier(0.22, 1, 0.36, 1)
export const easeIdle = Easing.bezier(0.65, 0, 0.35, 1)

let reduce = false
AccessibilityInfo.isReduceMotionEnabled?.()
  .then((v) => (reduce = !!v))
  .catch(() => {})
export const prefersReducedMotion = () => reduce

/** Staggered entrance: fade + 12px rise, 520ms, 60ms per index. */
export function useEntrance(index = 0) {
  const v = useRef(new Animated.Value(reduce ? 1 : 0)).current
  useEffect(() => {
    if (reduce) return
    Animated.timing(v, {
      toValue: 1,
      duration: 520,
      delay: index * 60,
      easing: easeOut,
      useNativeDriver: native,
    }).start()
  }, [v, index])
  return {
    opacity: v,
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
  }
}

/** Sphere breath: scale 1 → 1.04 over 8s, idle ease, loop. Halo runs in counter-phase. */
export function useBreath() {
  const v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduce) return
    const half = Theme.motion.sphereBreathMs / 2
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, {
          toValue: 1,
          duration: half,
          easing: easeIdle,
          useNativeDriver: native,
        }),
        Animated.timing(v, {
          toValue: 0,
          duration: half,
          easing: easeIdle,
          useNativeDriver: native,
        }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [v])
  return {
    core: { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) }] },
    halo: {
      opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0.5] }),
      transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.04, 1] }) }],
    },
  }
}
