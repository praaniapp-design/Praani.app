import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { DAY_PHASE_LABEL, DayPhase } from '../../../utils/homeTheme'
import { formatHomeDate } from '../../../utils/homeMoodPills'
import { Icon } from '../../ui/Icon'

type Props = {
  dayPhase: DayPhase
  displayName: string | null | undefined
  currentStreak: number
  onCheckInPress: () => void
}

export function BrightHeaderView({
  dayPhase,
  displayName,
  currentStreak,
  onCheckInPress,
}: Props): React.ReactElement {
  const greeting = DAY_PHASE_LABEL[dayPhase]
  const name = displayName?.trim() || 'Alex'

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.dateText}>{formatHomeDate().toUpperCase()}</Text>

        {currentStreak >= 1 ? (
          <TouchableOpacity style={styles.streakPill} onPress={onCheckInPress} activeOpacity={0.8}>
            <Icon name="flame" size={13} color="#D97706" />
            <Text style={styles.streakText}>{currentStreak}d Streak</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.streakPill} onPress={onCheckInPress} activeOpacity={0.8}>
            <Icon name="sparkle" size={13} color="#0284C7" />
            <Text style={styles.streakText}>Check-in</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.greetingText}>
        {greeting}, <Text style={styles.nameText}>{name}</Text>
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    paddingTop: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dateText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#9CA3AF',
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  streakText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#B45309',
  },
  greetingText: {
    fontFamily: DisplayFonts.regular,
    fontSize: 32,
    color: '#4B5563',
    letterSpacing: -0.4,
  },
  nameText: {
    fontFamily: DisplayFonts.bold,
    color: '#111827',
  },
})
