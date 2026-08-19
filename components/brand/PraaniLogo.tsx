import React from 'react'
import { Image, StyleSheet, ViewStyle } from 'react-native'

const LOGO = require('../../assets/images/icon.png')

type Props = {
  size?: number
  style?: ViewStyle
  accessibilityLabel?: string
}

/** Praani app mark — the official P sunburst logo. */
export function PraaniLogo({
  size = 48,
  style,
  accessibilityLabel = 'Praani',
}: Props): React.ReactElement {
  const radius = Math.round(size * 0.22)
  return (
    <Image
      source={LOGO}
      style={[styles.logo, { width: size, height: size, borderRadius: radius }, style]}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      accessibilityIgnoresInvertColors
    />
  )
}

const styles = StyleSheet.create({
  logo: {
    overflow: 'hidden',
  },
})
