import React, { useEffect, useRef } from 'react'
import { Animated, Dimensions, Platform, StyleSheet, View } from 'react-native'
import { BreatheSessionTheme } from '../../constants/BreatheSessionTheme'

const { width: screenWidth } = Dimensions.get('window')
const DEFAULT_SIZE = Math.min(screenWidth * 0.58, 280)
const PHASE_INPUT = [...BreatheSessionTheme.phaseInput]

type Props = {
  size?: number
  /** 0–1 breath cycle: 0 = contracted (exhale end), 1 = expanded (inhale end) */
  animValue?: Animated.Value
  /** Smooth phase color drift 0–4 (idle → inhale → hold-in → exhale → hold-out) */
  phaseAnim?: Animated.Value
  orbColor?: string
  glowColor?: string
  rippleColor?: string
  petalColor?: string
  /** Gentle pulse on complete / idle */
  isPlaying?: boolean
  children?: React.ReactNode
}

/**
 * Premium breathe orb — luminous 3D-feel sphere + thin outer ring.
 * Scales with inhale/exhale; no flat petal/mandala layers.
 */
export const BreathOrb: React.FC<Props> = ({
  size = DEFAULT_SIZE,
  animValue,
  phaseAnim,
  orbColor: orbColorStatic,
  glowColor: glowColorStatic,
  rippleColor: rippleColorStatic,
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
  const stage = size * 1.55

  /** Whole group breathes — sphere + outer ring grow/shrink together */
  const breathScale = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.72, 1.06],
  })

  const haloScale = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.28],
  })
  const haloOpacity = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.28, 0.55],
  })

  const outerRingScale = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [1.08, 1.22],
  })
  const outerRingOpacity = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.72],
  })

  const glowColorAnim = phaseAnim
    ? phaseAnim.interpolate({
        inputRange: PHASE_INPUT,
        outputRange: [...BreatheSessionTheme.orbGlow],
      })
    : null
  const rippleColorAnim = phaseAnim
    ? phaseAnim.interpolate({
        inputRange: PHASE_INPUT,
        outputRange: [...BreatheSessionTheme.rippleColor],
      })
    : null
  const coreMidAnim = phaseAnim
    ? phaseAnim.interpolate({
        inputRange: PHASE_INPUT,
        outputRange: [...BreatheSessionTheme.orbCoreMid],
      })
    : null
  const coreDeepAnim = phaseAnim
    ? phaseAnim.interpolate({
        inputRange: PHASE_INPUT,
        outputRange: [...BreatheSessionTheme.orbCoreDeep],
      })
    : null
  const coreHiAnim = phaseAnim
    ? phaseAnim.interpolate({
        inputRange: PHASE_INPUT,
        outputRange: [...BreatheSessionTheme.orbCoreHi],
      })
    : null

  const glowColor = glowColorStatic ?? BreatheSessionTheme.orbGlow[1]
  const rippleColor = rippleColorStatic ?? BreatheSessionTheme.rippleColor[1]
  const coreMid = orbColorStatic ?? BreatheSessionTheme.orbCoreMid[1]
  const coreDeep = BreatheSessionTheme.orbCoreDeep[1]
  const coreHi = BreatheSessionTheme.orbCoreHi[1]

  const ringSize = size * 1.12
  const sphereSize = size * 0.82

  const sphereWebGlow = Platform.select({
    web: {
      boxShadow: `inset 0 -22px 48px -14px rgba(8, 22, 16, 0.55), 0 0 48px ${glowColor}66, 0 0 96px ${glowColor}33`,
    } as object,
    ios: {
      shadowColor: glowColor,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.75,
      shadowRadius: 36,
    },
    android: { elevation: 16 },
    default: {},
  })

  const ringWebGlow = Platform.select({
    web: {
      boxShadow: `0 0 18px ${glowColor}55, 0 0 36px ${glowColor}28`,
    } as object,
    ios: {
      shadowColor: glowColor,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.55,
      shadowRadius: 16,
    },
    android: { elevation: 4 },
    default: {},
  })

  const haloWeb = Platform.select({
    web: {
      backgroundImage: `radial-gradient(closest-side, ${glowColor}55 0%, ${glowColor}22 42%, transparent 100%)`,
    } as object,
    default: {
      backgroundColor: glowColor.length === 7 ? `${glowColor}40` : glowColor,
    },
  })

  const sphereCoreWeb =
    Platform.OS === 'web'
      ? ({
          backgroundImage: [
            `radial-gradient(circle at 34% 28%, ${coreHi} 0%, transparent 46%)`,
            `radial-gradient(circle at 50% 58%, ${coreMid} 0%, ${coreDeep} 100%)`,
          ].join(', '),
        } as object)
      : { backgroundColor: coreMid }

  return (
    <View style={[styles.stage, { width: stage, height: stage }]}>
      <Animated.View
        pointerEvents="none"
        style={[styles.breathGroup, { transform: [{ scale: breathScale }] }]}
      >
        {/* Soft luminous bloom behind sphere */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.layer,
            haloWeb,
            {
              width: size * 1.35,
              height: size * 1.35,
              borderRadius: (size * 1.35) / 2,
              opacity: haloOpacity,
              transform: [{ scale: haloScale }],
            },
            Platform.OS !== 'web' && glowColorAnim
              ? { backgroundColor: glowColorAnim as unknown as string }
              : null,
          ]}
        />

        {/* Thin outer circular ring — design note: "the circle line outside" */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.layer,
            styles.outerRing,
            ringWebGlow,
            {
              width: ringSize,
              height: ringSize,
              borderRadius: ringSize / 2,
              borderColor: (rippleColorAnim ?? rippleColor) as unknown as string,
              opacity: outerRingOpacity,
              transform: [{ scale: outerRingScale }],
            },
          ]}
        />

        {/* Soft inner echo ring */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.layer,
            styles.innerRing,
            {
              width: size * 0.96,
              height: size * 0.96,
              borderRadius: (size * 0.96) / 2,
              borderColor: (rippleColorAnim ?? rippleColor) as unknown as string,
              opacity: 0.22,
            },
          ]}
        />

        {/* 3D-feel luminous sphere */}
        <View
          style={[
            styles.layer,
            styles.sphereWrap,
            {
              width: sphereSize,
              height: sphereSize,
              borderRadius: sphereSize / 2,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.sphereCore,
              sphereCoreWeb,
              sphereWebGlow,
              {
                width: sphereSize,
                height: sphereSize,
                borderRadius: sphereSize / 2,
              },
              Platform.OS !== 'web' && coreMidAnim
                ? { backgroundColor: coreMidAnim as unknown as string }
                : null,
            ]}
          >
            {Platform.OS !== 'web' ? (
              <>
                <Animated.View
                  style={[
                    styles.hl,
                    {
                      backgroundColor: (coreHiAnim ?? coreHi) as unknown as string,
                    },
                  ]}
                />
                <Animated.View
                  style={[
                    styles.shade,
                    {
                      backgroundColor: (coreDeepAnim ?? coreDeep) as unknown as string,
                    },
                  ]}
                />
                <View style={styles.sheen} />
              </>
            ) : (
              <>
                <View style={styles.sheen} />
                <View style={styles.rimLight} />
              </>
            )}
          </Animated.View>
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
  outerRing: {
    backgroundColor: 'transparent',
    borderWidth: 1.25,
  },
  innerRing: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  sphereWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  sphereCore: {
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? ({
          // Soft rim catch-light like praani-app orb core::after
          boxShadow:
            'inset 0 0 0 1px rgba(255,255,255,0.18), inset 0 10px 34px rgba(255,255,255,0.16)',
        } as object)
      : {}),
  },
  hl: {
    position: 'absolute',
    width: '70%',
    height: '55%',
    left: '8%',
    top: '6%',
    borderRadius: 9999,
    opacity: 0.88,
  },
  shade: {
    position: 'absolute',
    width: '70%',
    height: '55%',
    right: '4%',
    bottom: '6%',
    borderRadius: 9999,
    opacity: 0.45,
  },
  sheen: {
    position: 'absolute',
    left: '18%',
    top: '8%',
    width: '46%',
    height: '30%',
    borderRadius: 9999,
    backgroundColor: 'rgba(238,243,238,0.06)',
    opacity: 0.55,
    transform: [{ rotate: '-22deg' }],
  },
  rimLight: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  children: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
  },
})
