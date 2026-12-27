import { LinearGradient } from 'expo-linear-gradient'
import React, { useMemo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HabitDotGrid } from '../components/habits/HabitDotGrid'
import { HabitGlassCard } from '../components/habits/HabitGlassCard'
import { HabitIconWell } from '../components/habits/HabitIconWell'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { HabitTheme, HABIT_COLOR_MAP } from '../constants/HabitTheme'
import { HomeFonts, NumericFonts } from '../constants/HomeTypography'
import { completionsInLastNDays, computeHabitStreak } from '../engine/habitEngine'
import { useAppSelector } from '../hooks/useAppSelector'
import type { MainStackParamList } from '../types'
import { goBackOrHome } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'HabitsDashboard'>
}

function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <HabitGlassCard style={styles.statTile}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </HabitGlassCard>
  )
}

export function HabitsDashboardScreen({ navigation }: Props): React.ReactElement {
  const habits = useAppSelector((s) => s.habits?.habits ?? [])
  const completions = useAppSelector((s) => s.habits?.completions ?? {})

  const active = useMemo(() => habits.filter((h) => !h.archived), [habits])

  const bestStreak = useMemo(() => {
    let best = 0
    for (const h of active) {
      const s = computeHabitStreak(completions[h.id] ?? [])
      if (s > best) {
        best = s
      }
    }
    return best
  }, [active, completions])

  const weekCompletions = useMemo(() => {
    let total = 0
    for (const h of active) {
      total += completionsInLastNDays(completions[h.id] ?? [], 7)
    }
    return total
  }, [active, completions])

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[HabitTheme.bgElevated, HabitTheme.bg, HabitTheme.bg]}
        locations={[0, 0.32, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <HeaderBackButton
            onPress={() => goBackOrHome(navigation as never)}
            color={HabitTheme.text}
          />
          <View style={styles.headerSpacer} />
        </View>

        <ScreenScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.kicker}>INSIGHTS</Text>
          <Text style={styles.heroTitle}>Dashboard</Text>
          <Text style={styles.heroSub}>Consistency across your active habits</Text>

          <View style={styles.statRow}>
            <StatTile value={`${active.length}`} label="Active" />
            <StatTile value={`${bestStreak}`} label="Best streak" />
            <StatTile value={`${weekCompletions}`} label="This week" />
          </View>

          <Text style={styles.sectionLabel}>Last 4 weeks</Text>

          {active.length === 0 ? (
            <HabitGlassCard style={styles.emptyCard}>
              <Text style={styles.emptyHint}>
                Add a habit from the Habits screen to start building history here.
              </Text>
            </HabitGlassCard>
          ) : (
            active.map((habit) => {
              const days = completions[habit.id] ?? []
              const streak = computeHabitStreak(days)
              const color = HABIT_COLOR_MAP[habit.colorKey]
              return (
                <HabitGlassCard key={habit.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <HabitIconWell name={habit.icon} color={color} size={42} />
                    <View style={styles.cardMeta}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {habit.title}
                      </Text>
                      <Text style={styles.cardStreak}>
                        {streak > 0 ? `${streak}-day streak` : 'No streak yet'}
                      </Text>
                    </View>
                  </View>
                  <HabitDotGrid days={days} length={28} />
                </HabitGlassCard>
              )
            })
          )}
        </ScreenScrollView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HabitTheme.bg },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerSpacer: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: HabitTheme.accent,
    marginTop: 4,
  },
  heroTitle: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 34,
    color: HabitTheme.text,
    letterSpacing: -0.8,
    marginTop: 6,
  },
  heroSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HabitTheme.textSecondary,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 22,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  statTile: {
    flex: 1,
    paddingVertical: 18,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: NumericFonts.bold,
    fontSize: 26,
    color: HabitTheme.text,
    letterSpacing: -0.6,
  },
  statLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    marginTop: 4,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    letterSpacing: 0.4,
    color: HabitTheme.textMuted,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  card: {
    padding: 16,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardMeta: { flex: 1 },
  cardTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: HabitTheme.text,
    letterSpacing: -0.2,
  },
  cardStreak: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    marginTop: 2,
  },
  emptyCard: { padding: 20 },
  emptyHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    lineHeight: 20,
  },
})
