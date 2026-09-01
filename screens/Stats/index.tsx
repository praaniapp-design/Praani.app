import * as React from 'react'
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'

import { SCREEN_SCROLL_STYLE } from '../../constants/screenScrollStyle'
import { webMaxWidth } from '../../constants/responsive'
import { DisplayFonts, HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { HabitTheme, HABIT_COLOR_MAP } from '../../constants/HabitTheme'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { tabBarFloatingBottomInset } from '../../constants/TabTheme'
import { HabitGlassCard } from '../../components/habits/HabitGlassCard'
import { HabitIconWell } from '../../components/habits/HabitIconWell'
import { MoodTrendChart } from '../../components/premium/MoodTrendChart'
import { HomeEveningBackdrop } from '../../components/home/HomeEveningBackdrop'
import { Icon } from '../../components/ui/Icon'
import { useAppSelector } from '../../hooks'
import { computeHabitStreak, habitTodayKey, isHabitDoneOn } from '../../engine/habitEngine'
import { BADGE_LABELS } from '../../engine/streakEngine'
import type { MainStackParamList } from '../../types'
import { getMoodFlowById } from '../../data/moodFlows'
import { checkinToMoodPill, HOME_MOOD_PILLS } from '../../utils/homeMoodPills'

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const MODALITY_ACCENTS = {
  yoga: HabitTheme.accent,
  breathe: PraaniTheme.primary,
  meditate: PraaniTheme.primary,
  walk: PraaniTheme.primary,
} as const
const BADGE_TINT_BORDER = 'rgba(244,178,62,0.35)'
const BADGE_TINT_BG = 'rgba(244,178,62,0.1)'
const BADGE_TINT_TEXT = '#F4D9A0'

function dateKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function reasonLabel(id: string): string {
  switch (id) {
    case 'work':
      return 'work'
    case 'sleep':
      return 'sleep'
    case 'body':
      return 'body'
    case 'people':
      return 'people'
    case 'overwhelm':
      return 'overwhelm'
    default:
      return ''
  }
}

function sessionModality(
  modality: 'yoga' | 'breathe' | 'meditate' | 'sound' | 'walk' | undefined
): 'yoga' | 'breathe' | 'meditate' | 'sound' | 'walk' {
  return modality ?? 'yoga'
}

export default function StatsScreen() {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets, 16)
  const navigation = useNavigation()
  const chartWidth = Math.min(Dimensions.get('window').width - 72, 340)

  const completedSessions = useAppSelector((s) => s.yoga?.completedSessions ?? [])
  const streak = useAppSelector((s) => s.yoga?.currentStreak ?? 0)
  const badges = useAppSelector((s) => s.yoga?.badgesEarned ?? [])
  const moodCheckins = useAppSelector((s) => s.mood?.dailyCheckins ?? [])
  const habits = useAppSelector((s) => s.habits?.habits ?? [])
  const completions = useAppSelector((s) => s.habits?.completions ?? {})

  const todayMoodLine = React.useMemo(() => {
    const today = dateKey(new Date())
    const c = moodCheckins.find((x) => x.date === today)
    if (!c) {
      return null
    }
    const pill = HOME_MOOD_PILLS.find((p) => p.id === checkinToMoodPill(c))
    const reasons = (c.reasons ?? []).map(reasonLabel).filter(Boolean).slice(0, 2)
    const flow = c.prescribedFlowId ? getMoodFlowById(c.prescribedFlowId) : null
    const bits = [
      pill?.label ?? 'Checked in',
      reasons.length ? `(${reasons.join(', ')})` : null,
      flow ? flow.title : null,
    ].filter(Boolean)
    return bits.join(' · ')
  }, [moodCheckins])

  const totalSessions = completedSessions.length
  const totalMinutes = React.useMemo(
    () => completedSessions.reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0),
    [completedSessions]
  )

  const modalityCounts = React.useMemo(() => {
    const counts = { yoga: 0, breathe: 0, meditate: 0, walk: 0 }
    for (const s of completedSessions) {
      const m = sessionModality(s.modality)
      if (m === 'yoga') {
        counts.yoga++
      } else if (m === 'breathe') {
        counts.breathe++
      } else if (m === 'meditate') {
        counts.meditate++
      } else if (m === 'walk') {
        counts.walk++
      }
    }
    return counts
  }, [completedSessions])

  const walkSessions = React.useMemo(
    () => completedSessions.filter((s) => s.modality === 'walk'),
    [completedSessions]
  )
  const walkMinutes = React.useMemo(
    () => walkSessions.reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0),
    [walkSessions]
  )
  const walksThisWeek = React.useMemo(() => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 6)
    cutoff.setHours(0, 0, 0, 0)
    const key = cutoff.toISOString().slice(0, 10)
    return walkSessions.filter((s) => s.completedAt.slice(0, 10) >= key).length
  }, [walkSessions])
  const bestWalkSteps = React.useMemo(() => {
    let best = 0
    for (const s of walkSessions) {
      if ((s.estimatedSteps ?? 0) > best) {
        best = s.estimatedSteps ?? 0
      }
    }
    return best
  }, [walkSessions])

  const week = React.useMemo(() => {
    const practiced = new Set(completedSessions.map((s) => s.completedAt.slice(0, 10)))
    const today = new Date()
    today.setHours(12, 0, 0, 0)
    // Calendar week Mon → Sun (getDay: Sun=0 … Sat=6)
    const dow = today.getDay()
    const mondayOffset = dow === 0 ? -6 : 1 - dow
    const monday = new Date(today)
    monday.setDate(today.getDate() + mondayOffset)

    const todayKey = dateKey(today)
    const out: { letter: string; done: boolean; isToday: boolean }[] = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday)
      d.setDate(monday.getDate() + i)
      const key = dateKey(d)
      out.push({
        letter: DAY_LETTERS[d.getDay()],
        done: practiced.has(key),
        isToday: key === todayKey,
      })
    }
    return out
  }, [completedSessions])

  const daysThisCalendarWeek = React.useMemo(() => week.filter((d) => d.done).length, [week])

  const today = habitTodayKey()
  const activeHabits = React.useMemo(() => habits.filter((h) => !h.archived), [habits])
  const habitsDoneToday = React.useMemo(
    () => activeHabits.filter((h) => isHabitDoneOn(completions[h.id] ?? [], today)).length,
    [activeHabits, completions, today]
  )
  const bestHabitStreak = React.useMemo(() => {
    let best = 0
    for (const h of activeHabits) {
      const s = computeHabitStreak(completions[h.id] ?? [])
      if (s > best) {
        best = s
      }
    }
    return best
  }, [activeHabits, completions])

  const minutesLabel =
    totalMinutes >= 60
      ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`
      : `${totalMinutes}m`

  const streakLine =
    streak > 0
      ? 'Showing up is the whole practice. Keep it going.'
      : 'Your first session today starts the streak.'

  const openHabits = React.useCallback(
    (route: 'HabitsHome' | 'HabitsDashboard') => {
      const parent = navigation.getParent<StackNavigationProp<MainStackParamList>>()
      const nav = parent ?? (navigation as unknown as StackNavigationProp<MainStackParamList>)
      nav.navigate(route)
    },
    [navigation]
  )

  const openWalk = React.useCallback(() => {
    const parent = navigation.getParent<StackNavigationProp<MainStackParamList>>()
    const nav = parent ?? (navigation as unknown as StackNavigationProp<MainStackParamList>)
    nav.navigate('WalkHome')
  }, [navigation])

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[PraaniTheme.canvas, PraaniTheme.card, PraaniTheme.canvas]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <HomeEveningBackdrop />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView
          style={SCREEN_SCROLL_STYLE}
          contentContainerStyle={[styles.scroll, webMaxWidth(), { paddingBottom: scrollBottom }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.kicker}>OVERVIEW</Text>
          <Text style={styles.title}>Progress</Text>
          <Text style={styles.subtitle}>Practice, mood, and habits</Text>

          <HabitGlassCard style={styles.streakCard} accentEdge>
            <View style={styles.streakTop}>
              <Text style={styles.streakNumber}>{streak}</Text>
              <View style={styles.streakMeta}>
                <View style={styles.streakFlameRow}>
                  <Icon name="flame" size={16} color={PraaniTheme.primary} />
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
                    {d.done ? <Icon name="checkmark" size={12} color={PraaniTheme.card} /> : null}
                  </View>
                  <Text style={[styles.weekLetter, d.isToday && styles.weekLetterToday]}>
                    {d.letter}
                  </Text>
                </View>
              ))}
            </View>
          </HabitGlassCard>

          <View style={styles.statRow}>
            <StatTile value={`${totalSessions}`} label="Sessions" />
            <StatTile value={minutesLabel} label="Practiced" />
            <StatTile value={`${daysThisCalendarWeek}/7`} label="This week" />
          </View>

          <Text style={styles.sectionLabel}>By practice</Text>
          <View style={styles.modalityRow}>
            <ModalityTile
              label="Yoga"
              count={modalityCounts.yoga}
              accent={MODALITY_ACCENTS.yoga}
              icon="body-outline"
            />
            <ModalityTile
              label="Breathe"
              count={modalityCounts.breathe}
              accent={MODALITY_ACCENTS.breathe}
              icon="ellipse-outline"
            />
            <ModalityTile
              label="Meditate"
              count={modalityCounts.meditate}
              accent={MODALITY_ACCENTS.meditate}
              icon="play-circle-outline"
            />
            <ModalityTile
              label="Walk"
              count={modalityCounts.walk}
              accent={MODALITY_ACCENTS.walk}
              icon="walk-outline"
            />
          </View>

          <View style={styles.sectionHead}>
            <Text style={[styles.sectionLabel, styles.sectionHeadLabel]}>Walk</Text>
            <Pressable
              onPress={openWalk}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Open Walk"
            >
              <Text style={styles.sectionLink}>Open</Text>
            </Pressable>
          </View>
          <HabitGlassCard style={styles.habitsCard}>
            <View style={styles.habitsSummary}>
              <View style={styles.habitsSummaryItem}>
                <Text style={styles.habitsSummaryValue}>{walksThisWeek}</Text>
                <Text style={styles.habitsSummaryLabel}>This week</Text>
              </View>
              <View style={styles.habitsSummaryDivider} />
              <View style={styles.habitsSummaryItem}>
                <Text style={styles.habitsSummaryValue}>{walkMinutes}</Text>
                <Text style={styles.habitsSummaryLabel}>Minutes</Text>
              </View>
              <View style={styles.habitsSummaryDivider} />
              <View style={styles.habitsSummaryItem}>
                <Text style={styles.habitsSummaryValue}>
                  {bestWalkSteps > 0 ? bestWalkSteps.toLocaleString() : '—'}
                </Text>
                <Text style={styles.habitsSummaryLabel}>Best steps</Text>
              </View>
            </View>
            {walkSessions.length === 0 ? (
              <Pressable onPress={openWalk} style={styles.habitsEmpty} accessibilityRole="button">
                <Text style={styles.habitsEmptyTitle}>No walk sessions yet</Text>
                <Text style={styles.habitsEmptyBody}>
                  Start a Walk from Home when you mean to move with intention.
                </Text>
                <Text style={styles.sectionLink}>Open Walk</Text>
              </Pressable>
            ) : (
              <Pressable onPress={openWalk} style={styles.habitsFooter} accessibilityRole="button">
                <Text style={styles.sectionLink}>Open Walk</Text>
                <Icon name="chevron-forward" size={16} color={HabitTheme.accent} />
              </Pressable>
            )}
          </HabitGlassCard>

          <Text style={styles.sectionLabel}>Mood</Text>
          {todayMoodLine ? <Text style={styles.moodTodayLine}>Today · {todayMoodLine}</Text> : null}
          {moodCheckins.length > 0 ? (
            <MoodTrendChart checkins={moodCheckins} width={chartWidth} />
          ) : (
            <HabitGlassCard style={styles.moodEmpty}>
              <Text style={styles.habitsEmptyTitle}>No mood check-ins yet</Text>
              <Text style={styles.habitsEmptyBody}>
                Log how you feel from Home and a 7-day trend will appear here.
              </Text>
            </HabitGlassCard>
          )}

          <View style={styles.sectionHead}>
            <Text style={[styles.sectionLabel, styles.sectionHeadLabel]}>Habits</Text>
            <Pressable
              onPress={() => openHabits('HabitsDashboard')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Open habits insights"
            >
              <Text style={styles.sectionLink}>Insights</Text>
            </Pressable>
          </View>

          <HabitGlassCard style={styles.habitsCard}>
            <View style={styles.habitsSummary}>
              <View style={styles.habitsSummaryItem}>
                <Text style={styles.habitsSummaryValue}>
                  {habitsDoneToday}/{Math.max(activeHabits.length, 0)}
                </Text>
                <Text style={styles.habitsSummaryLabel}>Today</Text>
              </View>
              <View style={styles.habitsSummaryDivider} />
              <View style={styles.habitsSummaryItem}>
                <Text style={styles.habitsSummaryValue}>{bestHabitStreak}</Text>
                <Text style={styles.habitsSummaryLabel}>Best streak</Text>
              </View>
              <View style={styles.habitsSummaryDivider} />
              <View style={styles.habitsSummaryItem}>
                <Text style={styles.habitsSummaryValue}>{activeHabits.length}</Text>
                <Text style={styles.habitsSummaryLabel}>Active</Text>
              </View>
            </View>

            {activeHabits.length === 0 ? (
              <Pressable
                onPress={() => openHabits('HabitsHome')}
                style={styles.habitsEmpty}
                accessibilityRole="button"
              >
                <Text style={styles.habitsEmptyTitle}>No habits yet</Text>
                <Text style={styles.habitsEmptyBody}>
                  Add a short checklist to track daily consistency.
                </Text>
                <Text style={styles.sectionLink}>Open Habits</Text>
              </Pressable>
            ) : (
              <>
                {activeHabits.slice(0, 4).map((habit, i) => {
                  const days = completions[habit.id] ?? []
                  const done = isHabitDoneOn(days, today)
                  const color = HABIT_COLOR_MAP[habit.colorKey]
                  return (
                    <Pressable
                      key={habit.id}
                      onPress={() => openHabits('HabitsHome')}
                      style={[styles.habitRow, i > 0 && styles.habitRowBorder]}
                      accessibilityRole="button"
                      accessibilityLabel={`Open Habits for ${habit.title}`}
                    >
                      <HabitIconWell name={habit.icon} color={color} size={40} muted={done} />
                      <View style={styles.habitMeta}>
                        <Text style={styles.habitTitle} numberOfLines={1}>
                          {habit.title}
                        </Text>
                        <Text style={styles.habitSub}>
                          {done ? `${computeHabitStreak(days)}-day streak` : 'Not done today'}
                        </Text>
                      </View>
                      <View style={[styles.habitCheck, done && styles.habitCheckOn]}>
                        {done ? <Icon name="checkmark" size={14} color={PraaniTheme.card} /> : null}
                      </View>
                    </Pressable>
                  )
                })}
                <Pressable
                  onPress={() => openHabits('HabitsHome')}
                  style={styles.habitsFooter}
                  accessibilityRole="button"
                >
                  <Text style={styles.sectionLink}>Open Habits</Text>
                  <Icon name="chevron-forward" size={16} color={HabitTheme.accent} />
                </Pressable>
              </>
            )}
          </HabitGlassCard>

          {badges.length > 0 ? (
            <>
              <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Achievements</Text>
              <HabitGlassCard style={styles.badgesCard}>
                <View style={styles.badgeRow}>
                  {badges.map((id) => (
                    <View key={id} style={styles.badgeChip}>
                      <Icon name="medal-outline" size={13} color={PraaniTheme.primary} />
                      <Text style={styles.badgeChipText}>
                        {BADGE_LABELS[id as keyof typeof BADGE_LABELS] ?? id}
                      </Text>
                    </View>
                  ))}
                </View>
              </HabitGlassCard>
            </>
          ) : null}

          {totalSessions === 0 && activeHabits.length === 0 && walkSessions.length === 0 ? (
            <Text style={styles.emptyHint}>
              Finish a yoga, breathe, listen, or walk session — or add a habit — and it will show up
              here.
            </Text>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <HabitGlassCard style={styles.statTile}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </HabitGlassCard>
  )
}

function ModalityTile({
  label,
  count,
  accent,
  icon,
}: {
  label: string
  count: number
  accent: string
  icon: React.ComponentProps<typeof Icon>['name']
}) {
  return (
    <HabitGlassCard style={styles.modalityTile}>
      <View style={[styles.modalityIcon, { backgroundColor: `${accent}28` }]}>
        <Icon name={icon} size={16} color={accent} />
      </View>
      <Text style={styles.modalityCount}>{count}</Text>
      <Text style={styles.modalityLabel}>{label}</Text>
    </HabitGlassCard>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: HabitTheme.accent,
    marginTop: 8,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 34,
    color: HabitTheme.text,
    letterSpacing: -0.6,
    marginTop: 4,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    marginTop: 4,
    marginBottom: 20,
  },
  streakCard: {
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
    fontFamily: NumericFonts.bold,
    fontSize: 64,
    color: HabitTheme.text,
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
    color: HabitTheme.text,
  },
  streakHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textMuted,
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
    backgroundColor: HabitTheme.accent,
    borderColor: HabitTheme.accent,
  },
  weekDotToday: {
    borderColor: HabitTheme.accent,
  },
  weekLetter: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HabitTheme.textMuted,
  },
  weekLetterToday: { color: HabitTheme.accent },
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
  },
  statTile: {
    flex: 1,
    paddingVertical: 18,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: NumericFonts.bold,
    fontSize: 22,
    color: HabitTheme.text,
    letterSpacing: -0.4,
  },
  statLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HabitTheme.textMuted,
    marginTop: 4,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    letterSpacing: 0.5,
    color: HabitTheme.textMuted,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  moodTodayLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textSecondary,
    marginTop: -4,
    marginBottom: 12,
    lineHeight: 18,
  },
  sectionSpaced: { marginTop: 8 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionHeadLabel: {
    marginBottom: 0,
  },
  sectionLink: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HabitTheme.accent,
  },
  modalityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 22,
  },
  modalityTile: {
    width: '48%',
    flexGrow: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'flex-start',
  },
  modalityIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  modalityCount: {
    fontFamily: NumericFonts.bold,
    fontSize: 22,
    color: HabitTheme.text,
    letterSpacing: -0.4,
  },
  modalityLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HabitTheme.textMuted,
    marginTop: 2,
  },
  moodEmpty: {
    padding: 16,
    marginBottom: 22,
  },
  habitsCard: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    marginBottom: 18,
  },
  habitsSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: HabitTheme.hairline,
  },
  habitsSummaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  habitsSummaryDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    backgroundColor: HabitTheme.cardBorder,
  },
  habitsSummaryValue: {
    fontFamily: NumericFonts.bold,
    fontSize: 20,
    color: HabitTheme.text,
    letterSpacing: -0.3,
  },
  habitsSummaryLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: HabitTheme.textMuted,
    marginTop: 2,
  },
  habitsEmpty: {
    paddingVertical: 12,
    paddingBottom: 16,
  },
  habitsEmptyTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HabitTheme.text,
    marginBottom: 4,
  },
  habitsEmptyBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textMuted,
    lineHeight: 18,
    marginBottom: 10,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  habitRowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: HabitTheme.hairline,
  },
  habitMeta: { flex: 1 },
  habitTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HabitTheme.text,
    letterSpacing: -0.2,
  },
  habitSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HabitTheme.textMuted,
    marginTop: 2,
  },
  habitCheck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitCheckOn: {
    backgroundColor: HabitTheme.accent,
    borderColor: HabitTheme.accent,
  },
  habitsFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 2,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: HabitTheme.hairline,
  },
  badgesCard: {
    padding: 16,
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
    borderColor: BADGE_TINT_BORDER,
    backgroundColor: BADGE_TINT_BG,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  badgeChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: BADGE_TINT_TEXT,
  },
  emptyHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textMuted,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 8,
    paddingHorizontal: 24,
  },
})
