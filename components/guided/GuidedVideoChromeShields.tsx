import React from 'react'
import { Animated, Platform, StyleSheet, View } from 'react-native'
import type { ViewStyle } from 'react-native'
import { BlurView } from 'expo-blur'
import { LinearGradient } from 'expo-linear-gradient'

type Props = {
  opacity: Animated.Value
}

const webBlur = (px: number): ViewStyle | null =>
  Platform.OS === 'web'
    ? ({
        backdropFilter: `blur(${px}px) saturate(1.15)`,
        WebkitBackdropFilter: `blur(${px}px) saturate(1.15)`,
      } as ViewStyle)
    : null

/**
 * Frosted top/bottom bands over the iframe — heavy blur + soft tint
 * so YouTube title / “More videos” stay unreadable without a solid black bar.
 */
export function GuidedVideoChromeShields({ opacity }: Props): React.ReactElement {
  return (
    <Animated.View style={[styles.wrap, { opacity }]} pointerEvents="none">
      <View style={[styles.topBand, webBlur(28)]}>
        {Platform.OS !== 'web' ? (
          <BlurView intensity={90} tint="dark" style={StyleSheet.absoluteFill} />
        ) : null}
        <LinearGradient
          colors={['rgba(8,10,18,0.72)', 'rgba(8,10,18,0.42)', 'rgba(8,10,18,0)']}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <View style={[styles.bottomBand, webBlur(24)]}>
        {Platform.OS !== 'web' ? (
          <BlurView intensity={85} tint="dark" style={StyleSheet.absoluteFill} />
        ) : null}
        <LinearGradient
          colors={['rgba(8,10,18,0)', 'rgba(8,10,18,0.48)', 'rgba(8,10,18,0.7)']}
          locations={[0, 0.4, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 6,
  },
  topBand: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '26%',
    minHeight: 64,
    overflow: 'hidden',
  },
  bottomBand: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '34%',
    minHeight: 88,
    overflow: 'hidden',
  },
})
