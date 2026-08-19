import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import type { DayPhase } from '../../utils/homeTheme'
import { DAY_PHASE_LABEL } from '../../utils/homeTheme'
import { formatHomeDate } from '../../utils/homeMoodPills'
import { Icon } from '../ui/Icon'

type Props = {
  dayPhase: DayPhase
  displayName: string | null | undefined
  currentStreak: number
}

export function HomeEveningHeader({
  dayPhase,
  displayName,
  currentStreak,
}: Props): React.ReactElement {
  const greeting = DAY_PHASE_LABEL[dayPhase]
  const name = displayName?.trim() || 'there'

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.greeting}>{greeting},</Text>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.date}>{formatHomeDate()}</Text>
      </View>
      {currentStreak >= 1 ? (
        <View style={styles.streak}>
          <Icon name="flame-outline" size={14} color="#E5E7EB" />
          <Text style={styles.streakText}>
            {currentStreak} day{currentStreak === 1 ? '' : 's'} streak
          </Text>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  left: { flex: 1, paddingRight: 12 },
  greeting: {
    fontFamily: HomeFonts.medium,
    fontSize: 24,
    fontWeight: '400',
    color: '#D1D5DB',
    letterSpacing: -0.2,
    lineHeight: 28,
  },
  name: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 40,
    color: '#FFFFFF',
    letterSpacing: -0.8,
    lineHeight: 42,
    marginTop: 4,
  },
  date: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
    marginTop: 12,
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(251, 191, 36, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.45)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 4,
  },
  streakText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: '#FBBF24',
  },
})
