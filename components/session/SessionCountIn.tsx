import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts, NumericFonts } from '../../constants/HomeTypography'

type Props = {
  count: number | string
  eyebrow?: string
  sub?: string
}

/**
 * Pre-start / rest count-in — numbers on UX white only.
 * No photos, orbs, or session chrome.
 */
export function SessionCountIn({ count, eyebrow, sub }: Props): React.ReactElement {
  return (
    <View style={styles.page} accessibilityLabel={`${count}`}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <Text style={styles.count}>{count}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: HomeStudioTheme.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  count: {
    fontFamily: NumericFonts.extraBold,
    fontSize: 72,
    color: HomeStudioTheme.ink,
    letterSpacing: -2,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    marginTop: 14,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
})
