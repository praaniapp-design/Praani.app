import React from 'react'
import type { Animated, ViewStyle } from 'react-native'
import { BreathOrb } from '../listen/BreathOrb'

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
 * Web build of the studio breath orb. SkiaBreathOrb.tsx requires the native Skia file, which makes the web
 * bundler include all of react-native-skia (about 350 KB) even though it never runs on web. This file keeps
 * Skia out of the web bundle; native builds still use SkiaBreathOrb.tsx.
 */
export const SkiaBreathOrb: React.FC<Props> = (props) => <BreathOrb {...props} />
