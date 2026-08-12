import React from 'react'
import { Image, Platform, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'

type Props = {
  visible: boolean
}

/** Covers the YouTube iframe until the user presses play — hides native YouTube chrome. */
export function GuidedVideoBrandPoster({ visible }: Props): React.ReactElement | null {
  if (!visible) {
    return null
  }

  return (
    <View style={styles.wrap} pointerEvents="none">
      <Image
        source={GuidedSessionTheme.heroImage}
        style={styles.image}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <LinearGradient
        colors={['rgba(8,10,18,0.12)', 'rgba(8,10,18,0.78)']}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Text style={styles.kicker}>GUIDED STUDIO</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 6,
    backgroundColor: '#0C101A',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    ...Platform.select({
      web: { objectFit: 'cover' as const, objectPosition: 'center center' },
      default: {},
    }),
  },
  kicker: {
    position: 'absolute',
    top: 14,
    left: 14,
    fontFamily: HomeFonts.bold,
    fontSize: 9,
    letterSpacing: 1.6,
    color: GuidedSessionTheme.accent,
  },
})
