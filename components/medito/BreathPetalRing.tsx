import React, { useEffect, useRef } from 'react'
import { Animated, StyleSheet, View, Dimensions } from 'react-native'
import AppTheme from '../../constants/AppTheme'

const { width: screenWidth } = Dimensions.get('window')
const DEFAULT_SIZE = Math.min(screenWidth * 0.55, 220)

type Props = {
  size?: number
  /** 0–1 animated value for active breathing exercise */
  animValue?: Animated.Value
  /** Passive pulse when playing meditation (no breath phases) */
  isPlaying?: boolean
  passiveCycleMs?: number
  /** Petal orbit degrees per half-cycle (default 180). */
  passiveRotationDeg?: number
  petalColor?: string
  /** Smooth phase color drift (use instead of petalColor when set) */
  petalColorAnim?: Animated.AnimatedInterpolation<string | number>
  lightTheme?: boolean
  /**
   * Breathe session: no inner disc and petals stay off-center so phase text sits in open space.
   */
  immersive?: boolean
  /** Breathe hybrid: soft inner glow + full petals (meditation-style motion), no solid white disc */
  hybrid?: boolean
}

export const BreathPetalRing: React.FC<Props> = ({
  size = DEFAULT_SIZE,
  animValue,
  isPlaying = false,
  passiveCycleMs = 3000,
  passiveRotationDeg = 180,
  petalColor,
  petalColorAnim,
  lightTheme = false,
  immersive = false,
  hybrid = false,
}) => {
  const passivePulse = useRef(new Animated.Value(0)).current
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null)

  useEffect(() => {
    if (animValue) {
      return
    }
    if (!isPlaying) {
      pulseLoop.current?.stop()
      passivePulse.setValue(0)
      return
    }
    pulseLoop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(passivePulse, {
          toValue: 1,
          duration: passiveCycleMs,
          useNativeDriver: true,
        }),
        Animated.timing(passivePulse, {
          toValue: 0,
          duration: passiveCycleMs,
          useNativeDriver: true,
        }),
      ])
    )
    pulseLoop.current.start()
    return () => pulseLoop.current?.stop()
  }, [animValue, isPlaying, passivePulse, passiveCycleMs])

  const drive = animValue ?? passivePulse
  const circleWidth = size
  const petalDiameter = hybrid || !immersive ? circleWidth : circleWidth * 0.34
  const resolvedPetalColor =
    petalColor ?? (lightTheme ? 'rgba(255,255,255,0.25)' : `${AppTheme.colors.brand.meditate}33`)

  const showInnerDisc = !immersive && !hybrid

  const innerOpacity = showInnerDisc
    ? drive.interpolate({
        inputRange: [0, 1],
        outputRange: hybrid ? [0.12, 0.32] : [0.35, 0.85],
      })
    : undefined
  const innerScale = showInnerDisc
    ? drive.interpolate({
        inputRange: [0, 1],
        outputRange: hybrid ? [0.82, 1.02] : [0.88, 1.05],
      })
    : undefined

  const innerBackground = hybrid
    ? 'rgba(255,255,255,0.07)'
    : lightTheme
    ? 'rgba(255,255,255,0.9)'
    : 'rgba(255,255,255,0.92)'

  /** drive 0 = contracted (exhale), 1 = expanded (inhale) */
  const translateMin = hybrid ? circleWidth * 0.1 : !immersive ? 1 : circleWidth * 0.36
  const translateMax = hybrid ? circleWidth / 5.5 : !immersive ? circleWidth / 6 : circleWidth * 0.5

  const petalOpacity = hybrid ? 0.55 : 1

  return (
    <View style={[styles.container, { width: circleWidth * 1.5, height: circleWidth * 1.5 }]}>
      {showInnerDisc && innerOpacity && innerScale ? (
        <Animated.View
          style={[
            styles.innerCircle,
            {
              width: circleWidth,
              height: circleWidth,
              borderRadius: circleWidth / 2,
              opacity: innerOpacity,
              transform: [{ scale: innerScale }],
              backgroundColor: innerBackground,
            },
          ]}
        />
      ) : null}
      {Array.from({ length: 8 }).map((_, index) => {
        const rotation = drive.interpolate({
          inputRange: [0, 1],
          outputRange: [`${index * 45}deg`, `${index * 45 + passiveRotationDeg}deg`],
        })
        const translate = drive.interpolate({
          inputRange: [0, 1],
          outputRange: [translateMin, translateMax],
        })
        return (
          <Animated.View
            key={`petal-${index}`}
            style={[
              styles.petal,
              {
                width: petalDiameter,
                height: petalDiameter,
                borderRadius: petalDiameter / 2,
                backgroundColor: petalColorAnim ?? resolvedPetalColor,
                opacity: petalOpacity,
                transform: [
                  { rotateZ: rotation },
                  { translateX: translate },
                  { translateY: translate },
                ],
              },
            ]}
          />
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    position: 'absolute',
    zIndex: 0,
  },
  petal: {
    position: 'absolute',
    zIndex: 20,
  },
})
