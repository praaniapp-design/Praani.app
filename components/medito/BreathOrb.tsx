import React, { useEffect, useRef } from 'react'
import { Animated, Dimensions, Platform, StyleSheet, View } from 'react-native'

const { width: screenWidth } = Dimensions.get('window')
const DEFAULT_SIZE = Math.min(screenWidth * 0.58, 280)

type Props = {
  size?: number
  /** 0–1 breath cycle: 0 = contracted (exhale end), 1 = expanded (inhale end) */
  animValue?: Animated.Value
  orbColor: string
  glowColor: string
  rippleColor: string
  /** Gentle pulse on complete / idle */
  isPlaying?: boolean
  children?: React.ReactNode
}

function ringGlow(glowColor: string, intensity: 'soft' | 'strong' = 'soft') {
  const a = intensity === 'strong' ? '88' : '55'
  const b = intensity === 'strong' ? '44' : '28'
  return Platform.select({
    web: {
      boxShadow: `0 0 24px ${glowColor}${a}, 0 0 48px ${glowColor}${b}`,
    },
    ios: {
      shadowColor: glowColor,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: intensity === 'strong' ? 0.85 : 0.55,
      shadowRadius: intensity === 'strong' ? 28 : 18,
    },
    android: { elevation: intensity === 'strong' ? 12 : 6 },
    default: {},
  })
}

function haloGlow(glowColor: string) {
  return Platform.select({
    web: {
      boxShadow: `0 0 70px ${glowColor}50, 0 0 140px ${glowColor}28, 0 0 200px ${glowColor}14`,
    },
    ios: {
      shadowColor: glowColor,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 55,
    },
    android: { elevation: 10 },
    default: {},
  })
}

export const BreathOrb: React.FC<Props> = ({
  size = DEFAULT_SIZE,
  animValue,
  orbColor,
  glowColor,
  rippleColor,
  isPlaying = false,
  children,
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
  const stage = size * 1.5

  const haloScale = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.75, 1.42],
  })
  const haloOpacity = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.1, 0.28],
  })

  const outerRingScale = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.88, 1.18],
  })
  const outerRingOpacity = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.18, 0.42],
  })

  const rippleScale = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.82, 1.08],
  })
  const rippleOpacity = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.28, 0.72],
  })

  const bodyScale = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.9],
  })

  const haloTint = glowColor.length === 7 ? `${glowColor}38` : glowColor
  const rippleBright = glowColor.length === 7 ? `${glowColor}CC` : rippleColor

  const orbBodyGlow = Platform.select({
    web: {
      boxShadow: `0 0 55px ${glowColor}66, 0 0 110px ${glowColor}33`,
    },
    ios: {
      shadowColor: glowColor,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.7,
      shadowRadius: 44,
    },
    android: { elevation: 18 },
    default: {},
  })

  return (
    <View style={[styles.stage, { width: stage, height: stage }]}>
      {/* Ambient luminous halo */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.layer,
          haloGlow(glowColor),
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: haloTint,
            opacity: haloOpacity,
            transform: [{ scale: haloScale }],
          },
        ]}
      />

      {/* Outer echo ring — soft luminous stroke */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.layer,
          styles.ring,
          ringGlow(glowColor, 'soft'),
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: rippleBright,
            opacity: outerRingOpacity,
            transform: [{ scale: outerRingScale }],
          },
        ]}
      />

      {/* Inner ripple ring — brighter luminous stroke */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.layer,
          styles.ring,
          styles.ringInner,
          ringGlow(glowColor, 'strong'),
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: rippleColor,
            opacity: rippleOpacity,
            transform: [{ scale: rippleScale }],
          },
        ]}
      />

      {/* Orb body — no inner highlight sphere */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.layer,
          styles.bodyWrap,
          {
            width: size,
            height: size,
            transform: [{ scale: bodyScale }],
          },
        ]}
      >
        <View
          style={[
            styles.orbBody,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: orbColor,
            },
            orbBodyGlow,
          ]}
        />
      </Animated.View>

      {children ? <View style={styles.children}>{children}</View> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  layer: {
    position: 'absolute',
  },
  ring: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
  },
  ringInner: {
    borderWidth: 2,
  },
  bodyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbBody: {
    overflow: 'visible',
  },
  children: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
  },
})
