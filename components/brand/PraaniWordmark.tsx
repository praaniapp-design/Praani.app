import React from 'react'
import { StyleSheet, Text, View, ViewStyle } from 'react-native'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { PraaniLogo } from './PraaniLogo'

type Props = {
  /** Display size for the “praani” label; logo scales with it. */
  fontSize?: number
  color?: string
  style?: ViewStyle
  /** Tagline to the right of the name (home header). */
  showTagline?: boolean
}

/** Logo + “praani” wordmark for headers and brand moments. */
export function PraaniWordmark({
  fontSize = 26,
  color = HomeStudioTheme.forest,
  style,
  showTagline = false,
}: Props): React.ReactElement {
  const logoSize = Math.round(fontSize * 1.15)
  const taglineSize = Math.max(8, Math.round(fontSize * 0.34))

  return (
    <View
      style={[styles.row, style]}
      accessibilityRole="header"
      accessibilityLabel={showTagline ? `Praani. ${ProductCopy.brand.tagline}` : 'Praani'}
    >
      <PraaniLogo size={logoSize} accessibilityLabel="" />
      <Text style={[styles.name, { fontSize, lineHeight: Math.round(fontSize * 1.12), color }]}>
        praani
      </Text>
      {showTagline ? (
        <Text
          style={[
            styles.tagline,
            {
              fontSize: taglineSize,
              lineHeight: Math.round(taglineSize * 1.25),
              color: HomeStudioTheme.forest,
            },
          ]}
          numberOfLines={2}
        >
          {ProductCopy.brand.tagline}
        </Text>
      ) : null}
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
    flexShrink: 0,
  },
  tagline: {
    fontFamily: HomeFonts.semiBold,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    flexShrink: 1,
    maxWidth: 148,
    marginLeft: 2,
    opacity: 0.85,
  },
})
