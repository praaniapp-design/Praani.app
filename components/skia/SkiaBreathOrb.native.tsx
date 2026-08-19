import React from 'react'
import { View, StyleSheet } from 'react-native'
import type { Animated } from 'react-native'
import { Canvas, Circle, RadialGradient, vec, Blur } from '@shopify/react-native-skia'
import { BreathHybridOrb } from '../medito/BreathHybridOrb'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'

type Props = {
  size?: number
  animValue?: Animated.Value
  phaseAnim?: Animated.Value
  orbColor?: string
  glowColor?: string
  rippleColor?: string
  petalColor?: string
  isPlaying?: boolean
  children?: React.ReactNode
}

const DEFAULT = 280

/**
 * Skia ambient core — animation driven by BreathHybridOrb overlay for phase sync.
 */
export const SkiaBreathOrbNative: React.FC<Props> = ({
  size = DEFAULT,
  glowColor = HomeStudioTheme.primary,
  children,
  ...orbProps
}) => {
  const r = size / 2
  const center = vec(r, r)

  return (
    <View style={[styles.stage, { width: size * 1.5, height: size * 1.5 }]}>
      <Canvas style={{ width: size, height: size, position: 'absolute' }}>
        <Circle cx={r} cy={r} r={r * 0.92} opacity={0.35}>
          <RadialGradient
            c={center}
            r={r}
            colors={[`${glowColor}66`, `${glowColor}18`, 'transparent']}
          />
          <Blur blur={24} />
        </Circle>
        <Circle cx={r} cy={r} r={r * 0.55} color={glowColor} opacity={0.5}>
          <Blur blur={12} />
        </Circle>
      </Canvas>
      <BreathHybridOrb size={size} glowColor={glowColor} {...orbProps}>
        {children}
      </BreathHybridOrb>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
})
