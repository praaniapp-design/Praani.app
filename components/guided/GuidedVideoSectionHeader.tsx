import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'

type Props = {
  label: string
  hint?: string
}

export function GuidedVideoSectionHeader({ label, hint }: Props): React.ReactElement {
  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={['rgba(92,225,230,0.12)', 'rgba(92,225,230,0.04)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.accentBar} />
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: GuidedSessionTheme.accentBorder,
    marginBottom: 12,
    minHeight: 52,
  },
  accentBar: {
    width: 4,
    alignSelf: 'stretch',
    backgroundColor: GuidedSessionTheme.accent,
  },
  copy: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: GuidedSessionTheme.accent,
    textTransform: 'uppercase',
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: GuidedSessionTheme.textMuted,
    marginTop: 2,
  },
})
