import React from 'react'
import { View, StyleSheet } from 'react-native'
import type { Animated } from 'react-native'
import { Canvas, Circle, RadialGradient, vec, Blur } from '@shopify/react-native-skia'
import { BreathOrb } from '../medito/BreathOrb'
import { BreatheSessionTheme } from '../../constants/BreatheSessionTheme'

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
 * Skia ambient bloom under the premium BreathOrb for native.
 */
export const SkiaBreathOrbNative: React.FC<Props> = ({
  size = DEFAULT,
  glowColor = BreatheSessionTheme.orbGlow[1],
  children,
  ...orbProps
}) => {
  const r = size / 2
  const center = vec(r, r)

  return (
    <View style={[styles.stage, { width: size * 1.55, height: size * 1.55 }]}>
      <Canvas style={{ width: size, height: size, position: 'absolute' }}>
        <Circle cx={r} cy={r} r={r * 0.92} opacity={0.4}>
          <RadialGradient
            c={center}
            r={r}
            colors={[`${glowColor}77`, `${glowColor}22`, 'transparent']}
          />
          <Blur blur={24} />
        </Circle>
        <Circle cx={r} cy={r} r={r * 0.5} color={glowColor} opacity={0.45}>
          <Blur blur={14} />
        </Circle>
      </Canvas>
      <BreathOrb size={size} glowColor={glowColor} {...orbProps}>
        {children}
      </BreathOrb>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
})
