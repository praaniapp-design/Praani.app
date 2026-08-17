import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'

type Props = {
  color?: string
  fontSize?: number
  serif?: boolean
}

/** Praani wordmark — leaf is the tittle of the i, centered on the stem. */
export function PraaniWordmark({
  color = HomeStudioTheme.cream,
  fontSize = 26,
  serif = false,
}: Props): React.ReactElement {
  const leafW = Math.round(fontSize * 0.46)
  const leafH = Math.round(fontSize * 0.58)
  const lineHeight = Math.round(fontSize * 1.12)
  const leafTop = Math.round(fontSize * -0.34)
  const padTop = Math.round(fontSize * 0.34)

  return (
    <View
      style={[styles.row, { paddingTop: padTop }]}
      accessibilityRole="text"
      accessibilityLabel="Praani"
    >
      <Text
        style={[
          styles.letters,
          { color, fontSize, lineHeight, fontFamily: serif ? DisplayFonts.bold : HomeFonts.bold },
        ]}
      >
        Praan
      </Text>
      <View style={styles.iWrap}>
        <View style={[styles.leafSlot, { top: leafTop }]} pointerEvents="none">
          <Svg width={leafW} height={leafH} viewBox="0 0 10 13">
            <Path
              d="M5 0.4 C8.4 3.2 8.1 8.6 5 12.4 C1.9 8.6 1.6 3.2 5 0.4 Z"
              fill="#4ADE80"
              transform="rotate(24 5 12)"
            />
          </Svg>
        </View>
        <Text
          style={[
            styles.letters,
            styles.iStem,
            { color, fontSize, lineHeight, fontFamily: serif ? DisplayFonts.bold : HomeFonts.bold },
          ]}
        >
          {'\u0131'}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    overflow: 'visible',
  },
  iWrap: {
    position: 'relative',
    alignItems: 'center',
    overflow: 'visible',
  },
  leafSlot: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 2,
    overflow: 'visible',
  },
  letters: {
    fontFamily: HomeFonts.bold,
    letterSpacing: -0.8,
    includeFontPadding: false,
  },
  iStem: {
    letterSpacing: 0,
  },
})
