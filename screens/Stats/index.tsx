import * as React from 'react'
import { SCREEN_SCROLL_STYLE } from '../../constants/screenScrollStyle'
import { webMaxWidth } from '../../constants/responsive'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { tabBarFloatingBottomInset } from '../../constants/TabTheme'
import { MoodTrendChart } from '../../components/premium/MoodTrendChart'
import { HomeEveningBackdrop } from '../../components/home/HomeEveningBackdrop'
import { useAppSelector } from '../../hooks'
import { distinctPracticeDaysInLast7 } from '../../engine/dailySessionPicker'
import { BADGE_LABELS } from '../../engine/streakEngine'
import { Icon } from '../../components/ui/Icon'

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function dateKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export default function StatsScreen() {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets)

  const completedSessions = useAppSelector((s) => s.yoga?.completedSessions ?? [])
  const streak = useAppSelector((s) => s.yoga?.currentStreak ?? 0)
  const badges = useAppSelector((s) => s.yoga?.badgesEarned ?? [])
  const moodCheckins = useAppSelector((s) => s.mood?.dailyCheckins ?? [])

  const totalSessions = completedSessions.length
  const totalMinutes = React.useMemo(
    () => completedSessions.reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0),
    [completedSessions]
  )
  const daysThisWeek = React.useMemo(
    () => distinctPracticeDaysInLast7(completedSessions),
    [completedSessions]
  )

  // Last 7 days, oldest → today, marked if practiced.
  const week = React.useMemo(() => {
    const practiced = new Set(completedSessions.map((s) => s.completedAt.slice(0, 10)))
    const out: { letter: string; done: boolean; isToday: boolean }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      out.push({
        letter: DAY_LETTERS[d.getDay()],
        done: practiced.has(dateKey(d)),
        isToday: i === 0,
      })
    }
    return out
  }, [completedSessions])

  const minutesLabel =
    totalMinutes >= 60
      ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`
      : `${totalMinutes}m`

  const streakLine =
    streak > 0
      ? 'Showing up is the whole practice. Keep it going.'
      : 'Your first session today starts the streak.'

  return (
    <View style={styles.root}>
      <HomeEveningBackdrop />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView
          style={SCREEN_SCROLL_STYLE}
          contentContainerStyle={[styles.scroll, webMaxWidth(), { paddingBottom: scrollBottom }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Progress</Text>
          <Text style={styles.subtitle}>Your practice, day by day</Text>

          <View style={styles.streakCard}>
            <View style={styles.streakTop}>
              <Text style={styles.streakNumber}>{streak}</Text>
              <View style={styles.streakMeta}>
                <View style={styles.streakFlameRow}>
                  <Icon name="flame" size={16} color="#F4B23E" />
                  <Text style={styles.streakLabel}>day streak</Text>
                </View>
                <Text style={styles.streakHint}>{streakLine}</Text>
              </View>
            </View>

            <View style={styles.weekRow}>
              {week.map((d, i) => (
                <View key={i} style={styles.weekDay}>
                  <View
                    style={[
                      styles.weekDot,
                      d.done && styles.weekDotOn,
                      d.isToday && !d.done && styles.weekDotToday,
                    ]}
                  >
                    {d.done ? <Icon name="checkmark" size={12} color="#0A0B14" /> : null}
                  </View>
                  <Text style={[styles.weekLetter, d.isToday && styles.weekLetterToday]}>
                    {d.letter}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.statRow}>
            <StatTile value={`${totalSessions}`} label="Sessions" />
            <StatTile value={minutesLabel} label="Practiced" />
            <StatTile value={`${daysThisWeek}/7`} label="This week" />
          </View>

          <MoodTrendChart checkins={moodCheckins} />

          {badges.length > 0 ? (
            <View style={styles.badgesCard}>
              <Text style={styles.sectionLabel}>ACHIEVEMENTS</Text>
              <View style={styles.badgeRow}>
                {badges.map((id) => (
                  <View key={id} style={styles.badgeChip}>
                    <Icon name="ribbon-outline" size={13} color="#F4B23E" />
                    <Text style={styles.badgeChipText}>
                      {BADGE_LABELS[id as keyof typeof BADGE_LABELS] ?? id}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {totalSessions === 0 ? (
            <Text style={styles.emptyHint}>
              Finish any session — breathe, yoga, or listen — and it will show up here.
            </Text>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.statTile}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0B14' },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 34,
    color: '#FFFFFF',
    letterSpacing: -0.6,
    marginTop: 12,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: '#8A8FA3',
    marginTop: 4,
    marginBottom: 20,
  },
  streakCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 22,
    marginBottom: 14,
  },
  streakTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    marginBottom: 20,
  },
  streakNumber: {
    fontFamily: DisplayFonts.bold,
    fontSize: 64,
    color: '#FFFFFF',
    letterSpacing: -2,
    lineHeight: 68,
  },
  streakMeta: { flex: 1 },
  streakFlameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  streakLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  streakHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#8A8FA3',
    lineHeight: 18,
    marginTop: 4,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weekDay: { alignItems: 'center', gap: 6 },
  weekDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDotOn: {
    backgroundColor: '#5CE1E6',
    borderColor: '#5CE1E6',
  },
  weekDotToday: {
    borderColor: '#5CE1E6',
  },
  weekLetter: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: '#8A8FA3',
  },
  weekLetterToday: { color: '#5CE1E6' },
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  statTile: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingVertical: 18,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: HomeFonts.bold,
    fontSize: 22,
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  statLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: '#8A8FA3',
    marginTop: 4,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: '#8A8FA3',
    marginBottom: 12,
  },
  badgesCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 18,
    marginTop: 14,
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(244,178,62,0.35)',
    backgroundColor: 'rgba(244,178,62,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  badgeChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#F4D9A0',
  },
  emptyHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#8A8FA3',
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 16,
    paddingHorizontal: 24,
  },
})
