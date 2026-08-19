import React from 'react'
import { StyleSheet, Text, View, ViewStyle } from 'react-native'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts } from '../../constants/HomeTypography'
import { PraaniLogo } from './PraaniLogo'

type Props = {
  /** Display size for the “Praani” label; logo scales with it. */
  fontSize?: number
  color?: string
  style?: ViewStyle
}

/** Logo + “Praani” display wordmark for headers and brand moments. */
export function PraaniWordmark({
  fontSize = 26,
  color = HomeStudioTheme.forest,
  style,
}: Props): React.ReactElement {
  const logoSize = Math.round(fontSize * 1.15)

  return (
    <View style={[styles.row, style]} accessibilityRole="header" accessibilityLabel="Praani">
      <PraaniLogo size={logoSize} accessibilityLabel="" />
      <Text style={[styles.name, { fontSize, lineHeight: Math.round(fontSize * 1.12), color }]}>
        Praani
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  name: {
    fontFamily: DisplayFonts.bold,
    letterSpacing: -0.6,
  },
})
