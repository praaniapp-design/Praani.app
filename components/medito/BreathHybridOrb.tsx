import React, { useEffect, useRef } from 'react'
import { Animated, Dimensions, Platform, StyleSheet, View } from 'react-native'
import { BreatheSessionTheme } from '../../constants/BreatheSessionTheme'
import { BreathPetalRing } from './BreathPetalRing'

const { width: screenWidth } = Dimensions.get('window')
const DEFAULT_SIZE = Math.min(screenWidth * 0.58, 280)
const PHASE_INPUT = [...BreatheSessionTheme.phaseInput]

function ringGlowWeb() {
  return {
    boxShadow: '0 0 24px rgba(46, 94, 78, 0.35), 0 0 48px rgba(79, 124, 109, 0.2)',
  }
}

function ringGlowStrongWeb() {
  return {
    boxShadow: '0 0 32px rgba(46, 94, 78, 0.42), 0 0 64px rgba(79, 124, 109, 0.24)',
  }
}

function haloGlowWeb() {
  return {
    boxShadow: '0 0 70px rgba(46, 94, 78, 0.28), 0 0 140px rgba(79, 124, 109, 0.14)',
  }
}

type Props = {
  size?: number
  /** Breath scale 0–1 */
  animValue?: Animated.Value
  /** Smooth phase color drift 0–4 */
  phaseAnim?: Animated.Value
  /** Static colors when phaseAnim is omitted (e.g. complete screen) */
  orbColor?: string
  glowColor?: string
  rippleColor?: string
  petalColor?: string
  isPlaying?: boolean
  /** Half-cycle ms for passive listen pulse (default 3000). */
  passiveCycleMs?: number
  children?: React.ReactNode
}

/** Luminous rings + rotating petals + gradient core — breathe session signature */
export const BreathHybridOrb: React.FC<Props> = ({
  size = DEFAULT_SIZE,
  animValue,
  phaseAnim,
  orbColor: _orbColorStatic,
  glowColor: _glowColorStatic,
  rippleColor: rippleColorStatic,
  petalColor: petalColorStatic,
  isPlaying = false,
  passiveCycleMs = 3000,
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

  /** Unified inhale expand / exhale contract (synced to exerciseAnimVal) */
  const breathScale = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.68, 1.08],
  })

  const haloBgAnim = phaseAnim
    ? phaseAnim.interpolate({
        inputRange: PHASE_INPUT,
        outputRange: [...BreatheSessionTheme.haloBg],
      })
    : null

  const rippleColorAnim = phaseAnim
    ? phaseAnim.interpolate({
        inputRange: PHASE_INPUT,
        outputRange: [...BreatheSessionTheme.rippleColor],
      })
    : null

  const petalColorAnim = phaseAnim
    ? phaseAnim.interpolate({
        inputRange: PHASE_INPUT,
        outputRange: [...BreatheSessionTheme.phasePetal],
      })
    : null

  const haloBg = haloBgAnim ?? BreatheSessionTheme.haloBg[1]
  const rippleColor = rippleColorAnim ?? rippleColorStatic ?? BreatheSessionTheme.rippleColor[1]
  const petalColor = petalColorStatic ?? BreatheSessionTheme.phasePetal[1]

  const haloWeb = Platform.OS === 'web' ? haloGlowWeb() : {}
  const ringWebSoft = Platform.OS === 'web' ? ringGlowWeb() : {}
  const ringWebStrong = Platform.OS === 'web' ? ringGlowStrongWeb() : {}

  return (
    <View style={[styles.stage, { width: stage, height: stage }]}>
      <Animated.View
        pointerEvents="none"
        style={[styles.breathGroup, { transform: [{ scale: breathScale }] }]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.layer,
            haloWeb,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: haloBg,
              opacity: haloOpacity,
              transform: [{ scale: haloScale }],
            },
          ]}
        />

        <Animated.View
          pointerEvents="none"
          style={[
            styles.layer,
            styles.ring,
            ringWebSoft,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderColor: rippleColor,
              opacity: outerRingOpacity,
              transform: [{ scale: outerRingScale }],
            },
          ]}
        />

        <Animated.View
          pointerEvents="none"
          style={[
            styles.layer,
            styles.ring,
            styles.ringInner,
            ringWebStrong,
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

        <View style={styles.petalLayer} pointerEvents="none">
          <BreathPetalRing
            size={size}
            animValue={animValue}
            isPlaying={isPlaying}
            passiveCycleMs={passiveCycleMs}
            passiveRotationDeg={passiveCycleMs > 5000 ? 72 : 180}
            petalColor={petalColorAnim ? undefined : petalColor}
            petalColorAnim={petalColorAnim ?? undefined}
            hybrid
          />
        </View>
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
  breathGroup: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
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
  petalLayer: {
    position: 'absolute',
    zIndex: 10,
  },
  children: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
  },
})
