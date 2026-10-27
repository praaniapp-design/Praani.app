import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'

type Props = {
  currentDay: number
  totalDays: number
  percentComplete: number
}

export function GuidedVideoJourneyProgress({
  currentDay,
  totalDays,
  percentComplete,
}: Props): React.ReactElement {
  const pct = Math.max(0, Math.min(100, percentComplete))

  return (
    <View style={styles.wrap}>
      <Text style={styles.kicker}>YOUR PROGRESS</Text>
      <Text style={styles.day}>
        Day {currentDay} of {totalDays}
      </Text>
      <Text style={styles.pct}>{pct}% complete</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 20,
    marginBottom: 8,
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: GuidedSessionTheme.leaf,
    marginBottom: 10,
  },
  day: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: PraaniTheme.ink,
    letterSpacing: -0.3,
  },
  pct: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    marginTop: 4,
    marginBottom: 12,
  },
  track: {
    height: 5,
    borderRadius: 3,
    backgroundColor: PraaniTheme.primaryLight,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: GuidedSessionTheme.leaf,
  },
})
