import React from 'react'
import { Platform } from 'react-native'
import type { ViewStyle } from 'react-native'
import type { Animated } from 'react-native'
import { BreathHybridOrb } from '../medito/BreathHybridOrb'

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
 * Studio breath orb — native Skia when available, BreathHybridOrb fallback (web + dev).
 */
export const SkiaBreathOrb: React.FC<Props> = (props) => {
  if (Platform.OS === 'web') {
    return <BreathHybridOrb {...props} />
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { SkiaBreathOrbNative } = require('./SkiaBreathOrb.native') as {
      SkiaBreathOrbNative: React.FC<Props>
    }
    return <SkiaBreathOrbNative {...props} />
  } catch {
    return <BreathHybridOrb {...props} />
  }
}
