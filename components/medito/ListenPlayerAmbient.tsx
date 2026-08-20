import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'

type Props = {
  isPlaying?: boolean
}

/** Soft animated canvas for meditate playback — no photography, forest calm. */
export function ListenPlayerAmbient({ isPlaying = false }: Props): React.ReactElement {
  const driftA = useSharedValue(0)
  const driftB = useSharedValue(0)
  const breathe = useSharedValue(0)

  useEffect(() => {
    driftA.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 14000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 14000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    )
    driftB.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 18000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 18000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    )
  }, [driftA, driftB])

  useEffect(() => {
    const duration = isPlaying ? 9000 : 14000
    breathe.value = withRepeat(
      withSequence(
        withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    )
  }, [breathe, isPlaying])

  const orbAStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: -24 + driftA.value * 28 },
      { translateY: -18 + driftB.value * 22 },
      { scale: 0.92 + breathe.value * 0.14 },
    ],
    opacity: 0.34 + breathe.value * 0.12,
  }))

  const orbBStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: 30 - driftB.value * 36 },
      { translateY: 24 - driftA.value * 20 },
      { scale: 0.88 + breathe.value * 0.1 },
    ],
    opacity: 0.28 + breathe.value * 0.1,
  }))

  const orbCStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: driftB.value * 18 - 8 },
      { translateY: 40 + driftA.value * 16 },
      { scale: 1 + breathe.value * 0.08 },
    ],
    opacity: 0.2 + breathe.value * 0.08,
  }))

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={[PraaniTheme.canvas, '#F7F2EB', PraaniTheme.canvas]}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.orb, styles.orbA, orbAStyle]} />
      <Animated.View style={[styles.orb, styles.orbB, orbBStyle]} />
      <Animated.View style={[styles.orb, styles.orbC, orbCStyle]} />

      <View style={styles.vignetteTop} />
      <View style={styles.vignetteBottom} />
    </View>
  )
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orbA: {
    width: 320,
    height: 320,
    top: '12%',
    left: '8%',
    backgroundColor: HomeStudioTheme.accentWash,
  },
  orbB: {
    width: 280,
    height: 280,
    top: '34%',
    right: '-6%',
    backgroundColor: 'rgba(79, 124, 109, 0.16)',
  },
  orbC: {
    width: 220,
    height: 220,
    bottom: '18%',
    left: '22%',
    backgroundColor: 'rgba(46, 94, 78, 0.1)',
  },
  vignetteTop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    // Soft top fade
    shadowColor: PraaniTheme.canvas,
    shadowOffset: { width: 0, height: 40 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  vignetteBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 180,
    backgroundColor: 'rgba(255, 251, 246, 0.55)',
  },
})
