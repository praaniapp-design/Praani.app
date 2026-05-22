import React, { useEffect, useRef } from 'react'
import { Animated, StyleSheet, View, Dimensions } from 'react-native'
import Colors from '../../constants/Colors'

const { width: screenWidth } = Dimensions.get('window')
const DEFAULT_SIZE = Math.min(screenWidth * 0.55, 220)

type Props = {
  size?: number
  /** 0–1 animated value for active breathing exercise */
  animValue?: Animated.Value
  /** Passive pulse when playing meditation (no breath phases) */
  isPlaying?: boolean
  petalColor?: string
  lightTheme?: boolean
}

export const BreathPetalRing: React.FC<Props> = ({
  size = DEFAULT_SIZE,
  animValue,
  isPlaying = false,
  petalColor,
  lightTheme = false,
}) => {
  const passivePulse = useRef(new Animated.Value(0)).current
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null)

  useEffect(() => {
    if (animValue) return
    if (!isPlaying) {
      pulseLoop.current?.stop()
      passivePulse.setValue(0)
      return
    }
    pulseLoop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(passivePulse, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(passivePulse, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    )
    pulseLoop.current.start()
    return () => pulseLoop.current?.stop()
  }, [animValue, isPlaying, passivePulse])

  const drive = animValue ?? passivePulse
  const circleWidth = size
  const resolvedPetalColor =
    petalColor ?? (lightTheme ? 'rgba(255,255,255,0.25)' : `${Colors.light.primary}33`)

  const innerOpacity = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.85],
  })
  const innerScale = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.88, 1.05],
  })

  return (
    <View style={[styles.container, { width: circleWidth * 1.5, height: circleWidth * 1.5 }]}>
      <Animated.View
        style={[
          styles.innerCircle,
          {
            width: circleWidth,
            height: circleWidth,
            borderRadius: circleWidth / 2,
            opacity: innerOpacity,
            transform: [{ scale: innerScale }],
            backgroundColor: lightTheme ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.92)',
          },
        ]}
      />
      {Array.from({ length: 8 }).map((_, index) => {
        const rotation = drive.interpolate({
          inputRange: [0, 1],
          outputRange: [`${index * 45}deg`, `${index * 45 + 180}deg`],
        })
        const translate = drive.interpolate({
          inputRange: [0, 1],
          outputRange: [1, circleWidth / 6],
        })
        return (
          <Animated.View
            key={`petal-${index}`}
            style={[
              styles.petal,
              {
                width: circleWidth,
                height: circleWidth,
                borderRadius: circleWidth / 2,
                backgroundColor: resolvedPetalColor,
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
