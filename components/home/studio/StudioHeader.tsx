import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { DisplayFonts, HomeFonts, NumericFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import type { DayPhase } from '../../../utils/homeTheme'
import { DAY_PHASE_LABEL } from '../../../utils/homeTheme'
import { formatHomeDate } from '../../../utils/homeMoodPills'
import { Icon } from '../../ui/Icon'

type Props = {
  dayPhase: DayPhase
  displayName: string | null | undefined
  currentStreak: number
}

export function StudioHeader({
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
          <Icon name="flame-outline" size={14} color="#FBBF24" />
          <Text style={styles.streakText}>
            {currentStreak} day{currentStreak === 1 ? '' : 's'}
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
    marginBottom: 4,
  },
  left: { flex: 1, paddingRight: 12 },
  greeting: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: 0.2,
    lineHeight: 22,
  },
  name: {
    fontFamily: DisplayFonts.bold,
    fontSize: 42,
    color: HomeStudioTheme.textPrimary,
    letterSpacing: -0.8,
    lineHeight: 46,
    marginTop: 2,
  },
  date: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.accent,
    marginTop: 8,
    letterSpacing: 0.3,
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(251, 191, 36, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: HomeStudioTheme.pillRadius,
  },
  streakText: {
    fontFamily: NumericFonts.bold,
    fontSize: 12,
    color: '#FDE68A',
  },
})
