import React from 'react'
import { Image, ImageStyle, StyleSheet } from 'react-native'

const LOGO = require('../../assets/images/praani-leaf-transparent.png')

type Props = {
  size?: number
  style?: ImageStyle
  accessibilityLabel?: string
}

/** Praani leaf / p mark — transparent, no plate. */
export function PraaniLogo({
  size = 48,
  style,
  accessibilityLabel = 'Praani',
}: Props): React.ReactElement {
  return (
    <Image
      source={LOGO}
      style={[styles.logo, { width: size, height: size }, style]}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      accessibilityIgnoresInvertColors
    />
  )
}

const styles = StyleSheet.create({
  logo: {
    backgroundColor: 'transparent',
  },
})
