import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useMemo } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Svg, { Circle } from 'react-native-svg'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HabitGlassCard } from '../components/habits/HabitGlassCard'
import { HabitRow } from '../components/habits/HabitRow'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { HabitTheme } from '../constants/HabitTheme'
import { HomeStudioTheme } from '../constants/HomeStudioTheme'
import { HomeFonts, NumericFonts } from '../constants/HomeTypography'
import {
  computeHabitStreak,
  habitDotWindow,
  habitTodayKey,
  isHabitDoneOn,
} from '../engine/habitEngine'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { useAppSelector } from '../hooks/useAppSelector'
import { toggleCompletionToday } from '../redux/habitsSlice'
import type { MainStackParamList } from '../types'
import { formatHomeDate } from '../utils/homeMoodPills'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'HabitsHome'>
}

type PracticeTile = {
  id: 'yoga' | 'breathe' | 'meditate'
  title: string
  hint: string
  icon: string
  accent: string
  route: keyof Pick<MainStackParamList, 'YogaHome' | 'BreathingScreen' | 'MeditoHome'>
  done: boolean
}

const RING = 64
const STROKE = 6
const RADIUS = (RING - STROKE) / 2
const CIRC = 2 * Math.PI * RADIUS

function sessionModality(
  modality: 'yoga' | 'breathe' | 'meditate' | 'sound' | undefined
): 'yoga' | 'breathe' | 'meditate' | 'sound' {
  return modality ?? 'yoga'
}

export function HabitsHomeScreen({ navigation }: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const habits = useAppSelector((s) => s.habits?.habits ?? [])
  const completions = useAppSelector((s) => s.habits?.completions ?? {})
  const completedSessions = useAppSelector((s) => s.yoga?.completedSessions ?? [])
  const tabPad = useStudioHubTabBarPadding()

  const today = habitTodayKey()
  const practiceToday = new Date().toISOString().slice(0, 10)
  const activeHabits = useMemo(() => habits.filter((h) => !h.archived), [habits])

  const doneCount = useMemo(
    () => activeHabits.filter((h) => isHabitDoneOn(completions[h.id] ?? [], today)).length,
    [activeHabits, completions, today]
  )

  const practiceDoneCount = useMemo(() => {
    let n = 0
    const seen = { yoga: false, breathe: false, meditate: false }
    for (const s of completedSessions) {
      if (s.completedAt.slice(0, 10) !== practiceToday) continue
      const m = sessionModality(s.modality)
      if (m === 'yoga' && !seen.yoga) {
        seen.yoga = true
        n++
      }
      if (m === 'breathe' && !seen.breathe) {
        seen.breathe = true
        n++
      }
      if (m === 'meditate' && !seen.meditate) {
        seen.meditate = true
        n++
      }
    }
    return n
  }, [completedSessions, practiceToday])

  const totalTracked = activeHabits.length
  const progress = totalTracked === 0 ? 0 : doneCount / totalTracked
  const allDone = totalTracked > 0 && doneCount === totalTracked

  const practice: PracticeTile[] = useMemo(() => {
    const done = { yoga: false, breathe: false, meditate: false }
    for (const s of completedSessions) {
      const day = s.completedAt.slice(0, 10)
      if (day !== practiceToday) continue
      const m = sessionModality(s.modality)
      if (m === 'yoga') done.yoga = true
      if (m === 'breathe') done.breathe = true
      if (m === 'meditate') done.meditate = true
    }
    return [
      {
        id: 'yoga',
        title: 'Yoga',
        hint: 'Move',
        icon: 'body-outline',
        accent: HomeStudioTheme.leaf,
        route: 'YogaHome',
        done: done.yoga,
      },
      {
        id: 'breathe',
        title: 'Breathe',
        hint: 'Calm',
        icon: 'ellipse-outline',
        accent: HabitTheme.accent,
        route: 'BreathingScreen',
        done: done.breathe,
      },
      {
        id: 'meditate',
        title: 'Meditate',
        hint: 'Listen',
        icon: 'play-circle-outline',
        accent: HabitTheme.accent,
        route: 'MeditoHome',
        done: done.meditate,
      },
    ]
  }, [completedSessions, practiceToday])

  const onToggle = (habitId: string) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    dispatch(toggleCompletionToday({ habitId }))
  }

  const strokeDashoffset = CIRC * (1 - progress)

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[HabitTheme.bgElevated, HabitTheme.bg, HabitTheme.bg]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <HeaderBackButton onPress={() => navigation.goBack()} color={HabitTheme.text} />
          <Pressable
            onPress={() => navigation.navigate('HabitsDashboard')}
            style={({ pressed }) => [pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Open habits insights dashboard"
          >
            <LinearGradient
              colors={HomeStudioTheme.playGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.insightsBtn}
            >
              <Icon name="stats-chart" size={15} color={HomeStudioTheme.ink} />
              <Text style={styles.insightsBtnText}>Insights</Text>
            </LinearGradient>
          </Pressable>
        </View>

        <ScreenScrollView contentContainerStyle={[styles.scroll, { paddingBottom: tabPad }]}>
          <View style={styles.titleRow}>
            <View style={styles.titleBlock}>
              <Text style={styles.dateLine}>{formatHomeDate()}</Text>
              <Text style={styles.heroTitle}>Habits</Text>
            </View>
          </View>

          <HabitGlassCard style={styles.progressCard} accentEdge>
            <View style={styles.progressInner}>
              <View style={styles.ringWrap}>
                <Svg width={RING} height={RING}>
                  <Circle
                    cx={RING / 2}
                    cy={RING / 2}
                    r={RADIUS}
                    stroke={HomeStudioTheme.ring.track}
                    strokeWidth={STROKE}
                    fill="none"
                  />
                  <Circle
                    cx={RING / 2}
                    cy={RING / 2}
                    r={RADIUS}
                    stroke={allDone ? HabitTheme.success : HabitTheme.accent}
                    strokeWidth={STROKE}
                    fill="none"
                    strokeDasharray={`${CIRC} ${CIRC}`}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    rotation={-90}
                    origin={`${RING / 2}, ${RING / 2}`}
                  />
                </Svg>
                <View style={styles.ringCenter}>
                  {allDone ? (
                    <Icon name="checkmark" size={22} color={HabitTheme.success} />
                  ) : (
                    <Text style={styles.ringFrac}>
                      {doneCount}
                      <Text style={styles.ringOf}>/{Math.max(totalTracked, 1)}</Text>
                    </Text>
                  )}
                </View>
              </View>

              <View style={styles.progressCopy}>
                <Text style={styles.progressEyebrow}>
                  {allDone ? 'COMPLETE' : 'DAILY CHECKLIST'}
                </Text>
                <Text style={styles.progressTitle}>
                  {totalTracked === 0
                    ? 'No habits yet'
                    : allDone
                    ? 'All set for today'
                    : `${doneCount} of ${totalTracked} complete`}
                </Text>
                <Text style={styles.progressSub}>
                  {totalTracked === 0
                    ? 'Add a few actions you want to keep.'
                    : allDone
                    ? 'Nice consistency. Come back tomorrow.'
                    : 'Tap a habit to mark it done.'}
                </Text>
              </View>
            </View>

            {totalTracked > 0 ? (
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${Math.round(progress * 100)}%`,
                      backgroundColor: allDone ? HabitTheme.success : HabitTheme.accent,
                    },
                  ]}
                />
              </View>
            ) : null}

            <Pressable
              onPress={() => navigation.navigate('HabitsDashboard')}
              style={({ pressed }) => [styles.insightsLink, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Open full habit insights"
            >
              <View style={styles.insightsLinkLeft}>
                <View style={styles.insightsLinkIcon}>
                  <Icon name="stats-chart" size={14} color={HabitTheme.accent} />
                </View>
                <View>
                  <Text style={styles.insightsLinkTitle}>View insights</Text>
                  <Text style={styles.insightsLinkSub}>Streaks and 4-week history</Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={18} color={HabitTheme.accent} />
            </Pressable>
          </HabitGlassCard>

          <View style={styles.sectionHead}>
            <Text style={styles.sectionLabel}>Your practice</Text>
            <Text style={styles.sectionMeta}>{practiceDoneCount}/3 today</Text>
          </View>

          <View style={styles.practiceGrid}>
            {practice.map((tile) => (
              <Pressable
                key={tile.id}
                onPress={() => navigation.navigate(tile.route)}
                style={({ pressed }) => [styles.practiceTileWrap, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={`${tile.title}, ${tile.done ? 'done today' : 'not yet'}`}
              >
                <LinearGradient
                  colors={
                    tile.done
                      ? [HabitTheme.accentSoft, HabitTheme.card]
                      : [HabitTheme.card, HabitTheme.bgElevated]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0.8, y: 1 }}
                  style={[styles.practiceTile, tile.done && styles.practiceTileDone]}
                >
                  {tile.done ? (
                    <View style={[styles.doneBadge, { backgroundColor: tile.accent }]}>
                      <Icon name="checkmark" size={11} color={HomeStudioTheme.ink} />
                    </View>
                  ) : null}
                  <View style={[styles.practiceIcon, { backgroundColor: `${tile.accent}28` }]}>
                    <Icon name={tile.icon} size={20} color={tile.accent} />
                  </View>
                  <Text style={styles.practiceTitle}>{tile.title}</Text>
                  <Text style={styles.practiceHint}>{tile.done ? 'Done' : tile.hint}</Text>
                </LinearGradient>
              </Pressable>
            ))}
          </View>

          <View style={styles.sectionHead}>
            <Text style={styles.sectionLabel}>Checklist</Text>
            <Pressable
              onPress={() => navigation.navigate('AddHabit')}
              style={({ pressed }) => [styles.addChip, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Add a habit"
            >
              <Text style={styles.addChipText}>Add habit</Text>
              <Icon name="chevron-forward" size={14} color={HabitTheme.accent} />
            </Pressable>
          </View>

          {activeHabits.length === 0 ? (
            <HabitGlassCard style={styles.empty} accentEdge>
              <View style={styles.emptyIcon}>
                <Icon name="checkmark-done-outline" size={22} color={HabitTheme.accent} />
              </View>
              <Text style={styles.emptyTitle}>Build your checklist</Text>
              <Text style={styles.emptyBody}>
                Keep it short. A few habits you can actually finish beats a long unused list.
              </Text>
              <Pressable
                style={styles.emptyBtn}
                onPress={() => navigation.navigate('AddHabit')}
                accessibilityRole="button"
              >
                <LinearGradient
                  colors={HomeStudioTheme.playGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.emptyBtnFill}
                >
                  <Text style={styles.emptyBtnText}>Add a habit</Text>
                </LinearGradient>
              </Pressable>
            </HabitGlassCard>
          ) : (
            activeHabits.map((habit) => {
              const days = completions[habit.id] ?? []
              const week = habitDotWindow(days, 7)
              return (
                <HabitRow
                  key={habit.id}
                  habit={habit}
                  streak={computeHabitStreak(days)}
                  doneToday={isHabitDoneOn(days, today)}
                  weekDots={week}
                  onToggle={() => onToggle(habit.id)}
                />
              )
            })
          )}
        </ScreenScrollView>
        <StudioHubTabBar />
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
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingRight: 16,
  },
  insightsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  insightsBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: HomeStudioTheme.ink,
    letterSpacing: -0.1,
  },
  pressed: { opacity: 0.88, transform: [{ scale: 0.98 }] },
  scroll: { paddingHorizontal: 20 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  titleBlock: { flex: 1 },
  dateLine: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HabitTheme.accent,
    letterSpacing: 0.2,
    marginTop: 2,
  },
  heroTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 36,
    color: HabitTheme.text,
    letterSpacing: -0.8,
    marginTop: 4,
  },
  progressCard: {
    padding: 18,
    marginBottom: 28,
  },
  insightsLink: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: HabitTheme.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  insightsLinkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  insightsLinkIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HabitTheme.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(30,107,87,0.35)',
  },
  insightsLinkTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HabitTheme.text,
    letterSpacing: -0.2,
  },
  insightsLinkSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HabitTheme.textMuted,
    marginTop: 2,
  },
  progressInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  ringWrap: {
    width: RING,
    height: RING,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringFrac: {
    fontFamily: NumericFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
    letterSpacing: -0.4,
  },
  ringOf: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textMuted,
  },
  progressCopy: { flex: 1 },
  progressEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: HabitTheme.accent,
    marginBottom: 4,
  },
  progressTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
    letterSpacing: -0.3,
  },
  progressSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textMuted,
    lineHeight: 18,
    marginTop: 4,
  },
  barTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: HomeStudioTheme.ring.track,
    marginTop: 16,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: HomeStudioTheme.leaf,
    textTransform: 'uppercase',
  },
  sectionMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HabitTheme.textMuted,
  },
  practiceGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  practiceTileWrap: {
    flex: 1,
  },
  practiceTile: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
    paddingTop: 16,
    paddingBottom: 14,
    paddingHorizontal: 12,
    minHeight: 118,
    overflow: 'hidden',
  },
  practiceTileDone: {
    borderColor: HabitTheme.accentGlow,
  },
  doneBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  practiceIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  practiceTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 15,
    color: HabitTheme.text,
    letterSpacing: -0.2,
  },
  practiceHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HabitTheme.textMuted,
    marginTop: 2,
  },
  addChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  addChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HabitTheme.accent,
  },
  empty: {
    padding: 22,
  },
  emptyIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HabitTheme.accentSoft,
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  emptyBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    lineHeight: 21,
    marginBottom: 18,
  },
  emptyBtn: {
    alignSelf: 'flex-start',
    borderRadius: 14,
    overflow: 'hidden',
  },
  emptyBtnFill: {
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  emptyBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.ink,
  },
})
