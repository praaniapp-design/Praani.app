import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'

type Props = {
  color?: string
  fontSize?: number
}

/** Praani wordmark — leaf is the tittle of the i, centered on the stem. */
export function PraaniWordmark({
  color = HomeStudioTheme.cream,
  fontSize = 26,
}: Props): React.ReactElement {
  const leafW = Math.round(fontSize * 0.42)
  const leafH = Math.round(fontSize * 0.52)
  const lineHeight = Math.round(fontSize * 1.05)
  const leafTop = Math.round(fontSize * -0.26)

  return (
    <View style={styles.row} accessibilityRole="text" accessibilityLabel="Praani">
      <Text style={[styles.letters, { color, fontSize, lineHeight }]}>Praan</Text>
      <View style={styles.iWrap}>
        <View style={[styles.leafSlot, { top: leafTop }]} pointerEvents="none">
          <Svg width={leafW} height={leafH} viewBox="0 0 10 13">
            <Defs>
              <LinearGradient
                id="praaniLeaf"
                x1="5"
                y1="0"
                x2="5"
                y2="13"
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset="0" stopColor="#B5E06A" />
                <Stop offset="1" stopColor="#1E6B57" />
              </LinearGradient>
            </Defs>
            <Path
              d="M5 0.4 C8.4 3.2 8.1 8.6 5 12.4 C1.9 8.6 1.6 3.2 5 0.4 Z"
              fill="url(#praaniLeaf)"
              transform="rotate(24 5 12)"
            />
          </Svg>
        </View>
        <Text style={[styles.letters, styles.iStem, { color, fontSize, lineHeight }]}>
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
  },
  iWrap: {
    position: 'relative',
    alignItems: 'center',
  },
  leafSlot: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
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
