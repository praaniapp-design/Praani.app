import * as React from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'
import useColorScheme from '../../hooks/useColorScheme'
import { useAppSelector, useMinutesToStatsTime, useMsToMinutes, useQuote } from '../../hooks'
import { selectStreak, selectTotalDuration, selectTotalSessions } from '../../redux/selectors'
import Calendar from './Calendar'
import ManualEntry from './ManualEntry'
import { Icon } from '../../components/ui/Icon'

export default function StatsScreen() {
  const colorScheme = useColorScheme()
  const totalSessions = useAppSelector(selectTotalSessions)
  const totalDuration = useAppSelector(selectTotalDuration)
  const streak = useAppSelector(selectStreak)
  const totalMinutes = useMsToMinutes(totalDuration)
  const listenedStat = useMinutesToStatsTime(totalMinutes)
  const [manualEntryTimestamp, setManualEntryTimestamp] = React.useState<number>()
  const { quote, author } = useQuote()
  return (
    <>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Progress</Text>
          <Text style={styles.subtitle}>Streaks, sessions, and your practice calendar</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cards}>
            <StatCard
              icon="trophy"
              label="Current streak"
              value={`${streak} day${streak === 1 ? '' : 's'}`}
            />
            <StatCard
              icon="calendar"
              label="Total sessions"
              value={`${totalSessions} session${totalSessions === 1 ? '' : 's'}`}
            />
            <StatCard icon="time-outline" label="Time meditating" value={listenedStat} />
          </ScrollView>

          <Calendar key={colorScheme} setManualEntryTimestamp={setManualEntryTimestamp} />

          <View style={styles.quoteCard}>
            <Text style={styles.quoteAuthor}>{author}</Text>
            <Text style={styles.quoteText}>{quote}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <ManualEntry
          timestamp={manualEntryTimestamp}
          onDismiss={() => setManualEntryTimestamp(undefined)}
        />
      </View>
    </>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: 'trophy' | 'calendar' | 'time-outline'
  label: string
  value: string
}) {
  return (
    <View style={styles.card}>
      <Icon name={icon as never} size={28} color={YogaTheme.accent} style={styles.cardIcon} />
      <Text style={styles.cardLabel}>{label}</Text>
      <Text style={styles.cardValue}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: YogaTheme.appBackground,
  },
  scroll: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 32,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 30,
    color: YogaTheme.text,
    letterSpacing: -0.8,
    marginTop: 8,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  cards: {
    marginBottom: 30,
  },
  card: {
    width: 150,
    marginRight: 10,
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.md,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  cardIcon: {
    marginBottom: 10,
  },
  cardLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: YogaTheme.textMuted,
    textAlign: 'center',
    marginBottom: 4,
  },
  cardValue: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: YogaTheme.text,
    textAlign: 'center',
  },
  quoteCard: {
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.md,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    padding: 16,
    marginBottom: 30,
  },
  quoteAuthor: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: YogaTheme.textMuted,
    marginBottom: 8,
  },
  quoteText: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: YogaTheme.text,
    textAlign: 'center',
    lineHeight: 24,
  },
})
