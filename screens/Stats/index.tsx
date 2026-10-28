import * as React from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { Dimensions, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'

import { SCREEN_SCROLL_STYLE } from '../../constants/screenScrollStyle'
import { webMaxWidth } from '../../constants/responsive'
import { DisplayFonts, HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { HABIT_COLOR_MAP } from '../../constants/HabitTheme'
import { PraaniTheme, HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { tabBarFloatingBottomInset } from '../../constants/TabTheme'
import { HabitIconWell } from '../../components/habits/HabitIconWell'
import { MoodTrendChart } from '../../components/premium/MoodTrendChart'
import { Icon } from '../../components/ui/Icon'
import { useAppSelector } from '../../hooks'
import { useProgressStats, formatMinutes, rangeStart } from '../../hooks/useProgressStats'
import { loadResetLog, summariseResets, type ResetEntry } from '../../moment/state/resetStore'
import { MOODS } from '../../moment/content/mind'
import { WeekCard } from '../../components/WeekCard'
import { useEntitlement } from '../../hooks/useEntitlement'
import { canPlayReset } from '../../moment/logic/access'
import { summariseWeek } from '../../moment/logic/weekCard'
import type { ModalityKey, StatsRange } from '../../hooks/useProgressStats'
import { computeHabitStreak, habitTodayKey, isHabitDoneOn } from '../../engine/habitEngine'
import { BADGE_LABELS } from '../../engine/streakEngine'
import type { MainStackParamList } from '../../types'
import { getMoodFlowById } from '../../data/moodFlows'
import { checkinToMoodPill, HOME_MOOD_PILLS } from '../../utils/homeMoodPills'
import { practiceDayKey } from '../../utils/practiceDayKey'
import { activityDays, loadActivity, streakFrom } from '../../moment/logic/activityStreak'
import { loadBookends, loadDeskLog, loadMeetings } from '../../moment/next/state/nextStore'
import { CheckInTrendCard } from '../../moment/next/components/CheckInTrendCard'

/** Habits are retired from the user path (routes redirect Home). */
const SHOW_LEGACY_HABITS = false as boolean
const RANGES: { id: StatsRange; label: string }[] = [
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'all', label: 'All time' },
]

const MODALITIES: { key: ModalityKey; label: string }[] = [
  { key: 'yoga', label: 'Yoga' },
  { key: 'breathe', label: 'Breathe' },
  { key: 'meditate', label: 'Resets' },
  { key: 'walk', label: 'Walk' },
]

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
    default:
      return ''
  }
}

/**
 * Progress. One range selector drives every number on screen so the totals
 * can never contradict each other the way all-time and monthly tiles did.
 */
export default function StatsScreen() {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets, 16)
  const navigation = useNavigation()
  const chartWidth = Math.min(Dimensions.get('window').width - 72, 340)

  const [range, setRange] = React.useState<StatsRange>('week')
  const stats = useProgressStats(range)

  // Guided-reset before/after (mood picked in "What's on your mind?" → how they felt after).
  const [resetLog, setResetLog] = React.useState<ResetEntry[]>([])
  useFocusEffect(
    React.useCallback(() => {
      let live = true
      loadResetLog()
        .then((l) => live && setResetLog(l))
        .catch(() => undefined)
      return () => {
        live = false
      }
    }, [])
  )
  // Every real log on this phone counts toward the streak: sessions, resets and the minute button,
  // guided voice (bookends, desk, meeting prep, pranayama, tracks), bookend saves, desk moves, meeting prep.
  const [extraTimes, setExtraTimes] = React.useState<number[]>([])
  useFocusEffect(
    React.useCallback(() => {
      let live = true
      void Promise.all([loadActivity(), loadBookends(), loadDeskLog(), loadMeetings()])
        .then(([a, b, d, m]) => {
          if (live) setExtraTimes([...a, ...b, ...d, ...m].map((x) => x.at))
        })
        .catch(() => undefined)
      return () => {
        live = false
      }
    }, [])
  )
  const completedSessions = useAppSelector((s) => s.yoga?.completedSessions ?? [])
  const realDays = React.useMemo(
    () =>
      activityDays(
        completedSessions.map((s) => s.completedAt),
        resetLog.map((r) => r.at),
        extraTimes
      ),
    [completedSessions, resetLog, extraTimes]
  )
  const realStreak = React.useMemo(() => streakFrom(realDays), [realDays])
  const realWeek = React.useMemo(() => {
    const today = new Date()
    const todayKey = practiceDayKey(today)
    const dow = today.getDay()
    const monday = new Date(today)
    monday.setDate(today.getDate() + (dow === 0 ? -6 : 1 - dow))
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday)
      d.setDate(monday.getDate() + i)
      const key = practiceDayKey(d)
      return { letter: 'SMTWTFS'[d.getDay()], done: realDays.has(key), isToday: key === todayKey }
    })
  }, [realDays])

  const resetSummary = React.useMemo(
    () => summariseResets(resetLog, rangeStart(range)),
    [resetLog, range]
  )
  const entitlement = useEntitlement()
  const weekSummary = React.useMemo(() => summariseWeek(resetLog, new Date()), [resetLog])
  const topMoodLabel = resetSummary.topMood
    ? MOODS.find((m) => m.id === resetSummary.topMood)?.label ?? null
    : null

  const badges = useAppSelector((s) => s.yoga?.badgesEarned ?? [])
  const moodCheckins = useAppSelector((s) => s.mood?.dailyCheckins ?? [])
  const habits = useAppSelector((s) => s.habits?.habits ?? [])
  const completions = useAppSelector((s) => s.habits?.completions ?? {})

  const todayMoodLine = React.useMemo(() => {
    const today = practiceDayKey()
    const c = moodCheckins.find((x) => x.date === today)
    if (!c) {
      return null
    }
    const pill = HOME_MOOD_PILLS.find((p) => p.id === checkinToMoodPill(c))
    const reasons = (c.reasons ?? []).map(reasonLabel).filter(Boolean).slice(0, 2)
    const flow = c.prescribedFlowId ? getMoodFlowById(c.prescribedFlowId) : null
    return [
      pill?.label ?? 'Checked in',
      reasons.length ? `(${reasons.join(', ')})` : null,
      flow ? flow.title : null,
    ]
      .filter(Boolean)
      .join(' · ')
  }, [moodCheckins])

  const today = habitTodayKey()
  const activeHabits = React.useMemo(() => habits.filter((h) => !h.archived), [habits])
  const habitsDoneToday = React.useMemo(
    () => activeHabits.filter((h) => isHabitDoneOn(completions[h.id] ?? [], today)).length,
    [activeHabits, completions, today]
  )

  const modalityTotal = React.useMemo(
    () => MODALITIES.reduce((sum, m) => sum + stats.byModality[m.key], 0),
    [stats.byModality]
  )

  const openStack = React.useCallback(
    (route: 'HabitsHome' | 'HabitsDashboard' | 'WalkHome' | 'MomentHome') => {
      const parent = navigation.getParent<StackNavigationProp<MainStackParamList>>()
      const nav = parent ?? (navigation as unknown as StackNavigationProp<MainStackParamList>)
      nav.navigate(route)
    },
    [navigation]
  )

  const nothingYet = stats.sessions === 0 && activeHabits.length === 0 && realDays.size === 0

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#1D3A2E', 'rgba(11,20,17,0)']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 420 }}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView
          style={SCREEN_SCROLL_STYLE}
          contentContainerStyle={[styles.scroll, webMaxWidth(), { paddingBottom: scrollBottom }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Progress</Text>
          <Text style={styles.subtitle}>
            {nothingYet
              ? 'Only what you actually do shows up here. No estimates.'
              : 'Counted from what you actually did on this phone.'}
          </Text>

          {nothingYet ? (
            <Pressable
              onPress={() => openStack('MomentHome')}
              style={styles.emptyHero}
              accessibilityRole="button"
              accessibilityLabel="Open Moment — about 90 seconds"
            >
              <Image
                source={require('../../assets/images/sounds/calm.jpg')}
                style={styles.emptyArt}
                resizeMode="cover"
              />
              <LinearGradient
                colors={['rgba(11,20,17,0)', 'rgba(11,20,17,0.35)', 'rgba(11,20,17,0.94)']}
                locations={[0, 0.5, 1]}
                style={StyleSheet.absoluteFill}
              />
              <View style={{ height: 150 }} />
              <Text style={styles.emptyHeroTitle}>One Moment for right now.</Text>
              <Text style={styles.emptyHeroBody}>
                About a minute. Your first one starts your streak and your week.
              </Text>
              <View style={styles.emptyHeroCta}>
                <Text style={styles.emptyHeroCtaText}>Open Moment</Text>
              </View>
            </Pressable>
          ) : null}

          {nothingYet ? (
            <>
              <Text style={styles.sectionLabel}>What will show up here</Text>
              <View style={styles.ghostRow}>
                {[
                  { i: 'flame-outline', t: 'Streak', s: 'Days you did anything, even one minute.' },
                  { i: 'calendar-outline', t: 'Your week', s: 'What you did and what helped.' },
                  {
                    i: 'stats-chart-outline',
                    t: 'Your year',
                    s: 'A recap built from your own use.',
                  },
                ].map((g) => (
                  <View key={g.t} style={styles.ghost}>
                    <Icon name={g.i as never} size={16} color={PraaniTheme.primary} />
                    <Text style={styles.ghostT}>{g.t}</Text>
                    <Text style={styles.ghostS}>{g.s}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          {/* Streak and the week live in one card — they are the same idea. */}
          {realDays.size === 0 ? null : (
            <View style={styles.heroCard}>
              <View style={styles.heroTop}>
                <Text style={styles.heroNumber}>{realStreak}</Text>
                <View style={styles.heroMeta}>
                  <Text style={styles.heroLabel}>day streak</Text>
                  <Text style={styles.heroSub}>
                    {realWeek.filter((d) => d.done).length} of 7 days this week
                  </Text>
                </View>
                <Icon name="flame" size={22} color={PraaniTheme.primary} />
              </View>

              <View style={styles.weekRow}>
                {realWeek.map((d, i) => (
                  <View key={i} style={styles.weekDay}>
                    <View
                      style={[
                        styles.weekDot,
                        d.done && styles.weekDotOn,
                        d.isToday && !d.done && styles.weekDotToday,
                      ]}
                    >
                      {d.done ? <Icon name="checkmark" size={11} color="#EEF3EE" /> : null}
                    </View>
                    <Text style={[styles.weekLetter, d.isToday && styles.weekLetterToday]}>
                      {d.letter}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {!nothingYet ? (
            <View style={{ marginTop: 16 }}>
              <WeekCard
                week={weekSummary}
                canPlay={(id) => canPlayReset(id, entitlement)}
                onOpenReset={(trackId) => {
                  const parent = navigation.getParent<StackNavigationProp<MainStackParamList>>()
                  const nav =
                    parent ?? (navigation as unknown as StackNavigationProp<MainStackParamList>)
                  nav.navigate('MomentHome', { trackId })
                }}
                testID="progress-week-card"
              />
            </View>
          ) : null}

          <CheckInTrendCard />
          {nothingYet ? null : (
            <>
              <View style={styles.segment}>
                {RANGES.map((r) => (
                  <Pressable
                    key={r.id}
                    onPress={() => setRange(r.id)}
                    style={[styles.segmentItem, range === r.id && styles.segmentItemOn]}
                    accessibilityRole="button"
                    accessibilityLabel={r.label}
                    accessibilityState={{ selected: range === r.id }}
                  >
                    <Text style={[styles.segmentText, range === r.id && styles.segmentTextOn]}>
                      {r.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.statRow}>
                <StatTile value={`${stats.sessions}`} label="Sessions" />
                <StatTile value={formatMinutes(stats.minutes)} label="Practised" />
                <StatTile value={`${stats.activeDays}`} label="Active days" />
              </View>

              <Pressable
                onPress={() => {
                  const parent = navigation.getParent<StackNavigationProp<MainStackParamList>>()
                  const nav =
                    parent ?? (navigation as unknown as StackNavigationProp<MainStackParamList>)
                  ;(nav as unknown as { navigate: (r: string) => void }).navigate('Recap')
                }}
                style={styles.recapRow}
                accessibilityRole="button"
                accessibilityLabel="Open your week, month and year recap"
                testID="progress-recap-link"
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.recapTitle}>Your week, month and year</Text>
                  <Text style={styles.recapSub}>A recap of what you did and what helped.</Text>
                </View>
                <Icon name="chevron-forward" size={16} color={PraaniTheme.muted} />
              </Pressable>

              {MODALITIES.filter((m) => stats.byModality[m.key] > 0).length > 1 ? (
                <>
                  <Text style={styles.sectionLabel}>Where your time goes</Text>
                  <View style={styles.card}>
                    {MODALITIES.filter((m) => stats.byModality[m.key] > 0).map((m, i) => {
                      const count = stats.byModality[m.key]
                      const pct = Math.round((count / modalityTotal) * 100)
                      return (
                        <View key={m.key} style={[styles.barRow, i > 0 && styles.barRowSpaced]}>
                          <Text style={styles.barLabel}>{m.label}</Text>
                          <View style={styles.barTrack}>
                            <View style={[styles.barFill, { width: `${Math.max(pct, 4)}%` }]} />
                          </View>
                          <Text style={styles.barValue}>{count}</Text>
                        </View>
                      )
                    })}
                  </View>
                </>
              ) : null}

              <Text style={styles.sectionLabel}>Mood</Text>
              {todayMoodLine ? (
                <Text style={styles.moodTodayLine}>Today · {todayMoodLine}</Text>
              ) : null}
              {resetSummary.answered > 0 ? (
                <Text style={styles.moodTodayLine} testID="progress-reset-outcomes">
                  After resets · felt better {resetSummary.better} of {resetSummary.answered}
                  {topMoodLabel ? ` · most often before: ${topMoodLabel}` : ''}
                </Text>
              ) : null}
              {moodCheckins.length > 0 ? (
                <MoodTrendChart checkins={moodCheckins} width={chartWidth} />
              ) : resetSummary.answered > 0 ? null : (
                <EmptyBlock
                  title="Your before-and-after shows up here"
                  body="Tell Praani what's on your mind, do a reset, and say how you feel after. It stays on your phone."
                />
              )}
            </>
          )}

          {/* Habits only once someone has made one: new users never see an empty feature here. */}
          {SHOW_LEGACY_HABITS && activeHabits.length > 0 ? (
            <>
              <View style={styles.sectionHead}>
                <Text style={[styles.sectionLabel, styles.sectionHeadLabel]}>Habits</Text>
                <Pressable
                  onPress={() => openStack('HabitsDashboard')}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Open habit insights"
                >
                  <Text style={styles.sectionLink}>Insights</Text>
                </Pressable>
              </View>

              <View style={styles.card}>
                <>
                  <View style={styles.habitsHead}>
                    <Text style={styles.habitsHeadValue}>
                      {habitsDoneToday}/{activeHabits.length}
                    </Text>
                    <Text style={styles.habitsHeadLabel}>done today</Text>
                  </View>
                  {activeHabits.slice(0, 4).map((habit, i) => {
                    const days = completions[habit.id] ?? []
                    const done = isHabitDoneOn(days, today)
                    return (
                      <Pressable
                        key={habit.id}
                        onPress={() => openStack('HabitsHome')}
                        style={[styles.habitRow, i > 0 && styles.habitRowBorder]}
                        accessibilityRole="button"
                        accessibilityLabel={`Open habits for ${habit.title}`}
                      >
                        <HabitIconWell
                          name={habit.icon}
                          color={HABIT_COLOR_MAP[habit.colorKey]}
                          size={36}
                          muted={done}
                        />
                        <View style={styles.habitMeta}>
                          <Text style={styles.habitTitle} numberOfLines={1}>
                            {habit.title}
                          </Text>
                          <Text style={styles.habitSub}>
                            {done ? `${computeHabitStreak(days)}-day streak` : 'Not done today'}
                          </Text>
                        </View>
                        <View style={[styles.habitCheck, done && styles.habitCheckOn]}>
                          {done ? <Icon name="checkmark" size={13} color="#EEF3EE" /> : null}
                        </View>
                      </Pressable>
                    )
                  })}
                </>
              </View>
            </>
          ) : null}

          {badges.length > 0 ? (
            <>
              <Text style={styles.sectionLabel}>Achievements</Text>
              <View style={[styles.card, styles.badgeCard]}>
                {badges.map((id) => (
                  <View key={id} style={styles.badgeChip}>
                    <Icon name="medal-outline" size={13} color={PraaniTheme.primary} />
                    <Text style={styles.badgeChipText}>
                      {BADGE_LABELS[id as keyof typeof BADGE_LABELS] ?? id}
                    </Text>
                  </View>
                ))}
              </View>
            </>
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

function EmptyBlock({ title, body }: { title: string; body: string }) {
  return (
    <View style={[styles.card, styles.emptyInner]}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  recapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
  },
  recapTitle: { fontFamily: DisplayFonts.medium, fontSize: 18, color: PraaniTheme.ink },
  recapSub: { fontFamily: HomeFonts.medium, fontSize: 13, color: PraaniTheme.muted, marginTop: 3 },
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingTop: 32 },

  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: PraaniTheme.primary,
    marginTop: 10,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: DisplayFonts.regular,
    fontSize: 34,
    lineHeight: 40,
    color: PraaniTheme.ink,
    letterSpacing: -0.55,
    marginTop: 4,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
    marginBottom: 18,
    maxWidth: 320,
  },

  emptyArt: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  ghostRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  ghost: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(143,209,168,0.22)',
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 6,
  },
  ghostT: { fontFamily: HomeFonts.semiBold, fontSize: 13, color: PraaniTheme.ink },
  ghostS: { fontFamily: HomeFonts.medium, fontSize: 12, lineHeight: 16, color: PraaniTheme.muted },
  emptyHero: {
    overflow: 'hidden',
    backgroundColor: '#14231D',
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.08)',
    borderRadius: 24,
    padding: 24,
    marginBottom: 14,
    gap: 8,
  },
  emptyHeroEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.3,
    color: 'rgba(255,248,239,0.62)',
  },
  emptyHeroTitle: {
    fontFamily: DisplayFonts.regular,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.4,
    color: '#EEF3EE',
  },
  emptyHeroBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,248,239,0.72)',
    marginBottom: 6,
  },
  emptyHeroCta: {
    alignSelf: 'flex-start',
    marginTop: 4,
    backgroundColor: '#8FD1A8',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  emptyHeroCtaText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: '#0B1411',
    letterSpacing: -0.1,
  },

  heroCard: {
    backgroundColor: PraaniTheme.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    padding: 20,
  },
  // New users: the empty streak card is hidden; the Open Moment card is the one focal point.
  heroCardMuted: { display: 'none' },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroNumber: {
    fontFamily: NumericFonts.bold,
    fontSize: 46,
    color: PraaniTheme.ink,
    letterSpacing: -1.5,
    lineHeight: 50,
  },
  heroMeta: { flex: 1 },
  heroLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
  heroSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    marginTop: 2,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  weekDay: { alignItems: 'center', gap: 7 },
  weekDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: HomeStudioTheme.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDotOn: { backgroundColor: PraaniTheme.primary },
  weekDotToday: {
    borderWidth: 2,
    borderColor: PraaniTheme.primary,
    backgroundColor: 'transparent',
  },
  weekLetter: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: PraaniTheme.muted,
  },
  weekLetterToday: { color: PraaniTheme.primary },

  segment: {
    flexDirection: 'row',
    backgroundColor: HomeStudioTheme.muted,
    borderRadius: 12,
    padding: 3,
    marginTop: 18,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  segmentItemOn: { backgroundColor: PraaniTheme.card },
  segmentText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  segmentTextOn: { color: PraaniTheme.ink },

  statRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  statTile: {
    flex: 1,
    backgroundColor: PraaniTheme.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    paddingVertical: 18,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: NumericFonts.bold,
    fontSize: 24,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    marginTop: 4,
  },

  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: PraaniTheme.sub,
    marginTop: 28,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 12,
  },
  sectionHeadLabel: { flex: 1, marginTop: 0, marginBottom: 0 },
  sectionLink: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },

  card: {
    backgroundColor: PraaniTheme.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    padding: 18,
  },

  barRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  barRowSpaced: { marginTop: 14 },
  barLabel: {
    width: 72,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: HomeStudioTheme.muted,
    overflow: 'hidden',
  },
  barFill: { height: 8, borderRadius: 4, backgroundColor: PraaniTheme.primary },
  barValue: {
    width: 26,
    textAlign: 'right',
    fontFamily: NumericFonts.bold,
    fontSize: 14,
    color: PraaniTheme.ink,
  },

  moodTodayLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    marginBottom: 12,
  },

  habitsHead: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 14 },
  habitsHeadValue: {
    fontFamily: NumericFonts.bold,
    fontSize: 22,
    color: PraaniTheme.ink,
  },
  habitsHeadLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  habitRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  habitRowBorder: {
    borderTopWidth: 1,
    borderTopColor: HomeStudioTheme.glassBorder,
  },
  habitMeta: { flex: 1 },
  habitTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  habitSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    marginTop: 2,
  },
  habitCheck: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: HomeStudioTheme.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitCheckOn: {
    backgroundColor: PraaniTheme.primary,
    borderColor: PraaniTheme.primary,
  },

  badgeCard: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badgeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  badgeChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },

  emptyInner: { alignItems: 'center', gap: 6, paddingVertical: 8 },
  emptyTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  emptyBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    textAlign: 'center',
    lineHeight: 19,
  },
})
