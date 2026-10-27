import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'

type Props = {
  label: string
  hint?: string
}

export function GuidedVideoSectionHeader({ label, hint }: Props): React.ReactElement {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 16,
    marginBottom: 12,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: GuidedSessionTheme.leaf,
    textTransform: 'uppercase',
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: GuidedSessionTheme.textSecondary,
    marginTop: 4,
  },
})
