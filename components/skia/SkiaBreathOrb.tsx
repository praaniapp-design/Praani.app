import React from 'react'
import { Platform } from 'react-native'
import type { ViewStyle } from 'react-native'
import type { Animated } from 'react-native'
import { BreathOrb } from '../medito/BreathOrb'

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
  style?: ViewStyle
}

/**
 * Studio breath orb — premium 3D sphere + thin outer ring (web + native fallback).
 * Native Skia glow layer still available via SkiaBreathOrb.native when present.
 */
export const SkiaBreathOrb: React.FC<Props> = (props) => {
  if (Platform.OS === 'web') {
    return <BreathOrb {...props} />
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { SkiaBreathOrbNative } = require('./SkiaBreathOrb.native') as {
      SkiaBreathOrbNative: React.FC<Props>
    }
    return <SkiaBreathOrbNative {...props} />
  } catch {
    return <BreathOrb {...props} />
  }
}
