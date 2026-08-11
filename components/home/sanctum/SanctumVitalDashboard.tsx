import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useMemo } from 'react'
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import { Icon } from '../../ui/Icon'
import { logDailyCheckin } from '../../../redux/moodSlice'
import type { DailyCheckin } from '../../../redux/moodSlice'
import {
  checkinToMoodPill,
  HOME_MOOD_PILLS,
  moodPillToCheckin,
} from '../../../utils/homeMoodPills'
import type { HomeMoodPillId } from '../../../utils/homeMoodPills'
import { distinctPracticeDaysInLast7 } from '../../../engine/dailySessionPicker'

type Props = {
  minutesToday: number
  goalMinutes?: number
  currentStreak: number
  completedSessions: { completedAt: string }[]
  todayCheckin?: DailyCheckin
  onOpenCheckIn?: () => void
}

const RING_SIZE = 82
const STROKE_WIDTH = 7
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function SanctumVitalDashboard({
  minutesToday,
  goalMinutes = 10,
  currentStreak,
  completedSessions,
  todayCheckin,
  onOpenCheckIn,
}: Props): React.ReactElement {
  const dispatch = useAppDispatch()

  const activeMoodId = useMemo(
    () => (todayCheckin ? checkinToMoodPill(todayCheckin) : null),
    [todayCheckin]
  )

  const days7 = useMemo(
    () => distinctPracticeDaysInLast7(completedSessions),
    [completedSessions]
  )

  const progressRatio = Math.min(1, minutesToday / goalMinutes)
  const strokeDashoffset = CIRCUMFERENCE * (1 - progressRatio)

  const handleMoodSelect = (id: HomeMoodPillId) => {
    if (Platform.OS !== 'web') {
      void Haptics.selectionAsync()
    }
    dispatch(logDailyCheckin(moodPillToCheckin(id)))
  }

  return (
    <View style={styles.cardContainer}>
      <LinearGradient
        colors={['rgba(21, 27, 41, 0.92)', 'rgba(12, 16, 26, 0.97)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardGradient}
      >
        {/* ── Top Header ─────────────────────────────────────── */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrow}>DAILY BALANCE</Text>
            <Text style={styles.cardTitle}>Vitality Meter</Text>
          </View>
          <View style={styles.streakPill}>
            <Icon name="sparkle" size={11} color="#10B981" />
            <Text style={styles.streakPillText}>
              {minutesToday >= goalMinutes ? 'Goal Achieved' : `${goalMinutes - minutesToday}m Remaining`}
            </Text>
          </View>
        </View>

        {/* ── Progress Meter & Metrics ──────────────────────── */}
        <View style={styles.meterRow}>
          <View style={styles.ringWrap}>
            <Svg width={RING_SIZE} height={RING_SIZE}>
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth={STROKE_WIDTH}
                fill="none"
              />
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                stroke="#2DD4BF"
                strokeWidth={STROKE_WIDTH}
                fill="none"
                strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                rotation={-90}
                origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
              />
            </Svg>
            <View style={styles.ringCenterText}>
              <Text style={styles.ringVal}>{minutesToday}</Text>
              <Text style={styles.ringSub}>/{goalMinutes}m</Text>
            </View>
          </View>

          <View style={styles.metricsCol}>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>MINDFUL PRACTICE TODAY</Text>
              <Text style={styles.metricVal}>
                {minutesToday > 0 ? `${minutesToday} minutes completed` : 'No sessions completed yet'}
              </Text>
            </View>

            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>7-DAY CONSISTENCY</Text>
              <View style={styles.dotsRow}>
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <View
                    key={d}
                    style={[styles.dot, d <= days7 && styles.dotActive]}
                  />
                ))}
                <Text style={styles.dotsText}>{days7}/7 Days</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── State & Need Selector ─────────────────────────── */}
        <View style={styles.moodSection}>
          <View style={styles.moodHeaderRow}>
            <Text style={styles.moodHeaderTitle}>HOW ARE YOU FEELING?</Text>
            {onOpenCheckIn ? (
              <TouchableOpacity onPress={onOpenCheckIn} hitSlop={8}>
                <Text style={styles.checkinLink}>Full Check-in →</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.pillsWrap}>
            {HOME_MOOD_PILLS.map((pill) => {
              const active = activeMoodId === pill.id
              return (
                <Pressable
                  key={pill.id}
                  onPress={() => handleMoodSelect(pill.id)}
                  style={[styles.pill, active && styles.pillActive]}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>
                    {pill.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 28,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardGradient: {
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#2DD4BF',
  },
  cardTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: '#FFFFFF',
    marginTop: 2,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(45, 212, 191, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.25)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 16,
  },
  streakPillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#5CE1E6',
  },
  meterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  ringWrap: {
    position: 'relative',
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenterText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringVal: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 22,
    color: '#FFFFFF',
  },
  ringSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 10,
    color: '#8A8FA3',
    marginTop: -3,
  },
  metricsCol: {
    flex: 1,
    gap: 10,
  },
  metricItem: {},
  metricLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 9,
    letterSpacing: 1.2,
    color: '#8A8FA3',
  },
  metricVal: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#E5E7EB',
    marginTop: 2,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  dotActive: {
    backgroundColor: '#2DD4BF',
  },
  dotsText: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: '#8A8FA3',
    marginLeft: 6,
  },
  moodSection: {
    marginTop: 14,
  },
  moodHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  moodHeaderTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 9,
    letterSpacing: 1.3,
    color: 'rgba(255, 255, 255, 0.55)',
  },
  checkinLink: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: '#2DD4BF',
  },
  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  pillActive: {
    backgroundColor: 'rgba(45, 212, 191, 0.2)',
    borderColor: 'rgba(45, 212, 191, 0.5)',
  },
  pillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#D1D5DB',
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
})
