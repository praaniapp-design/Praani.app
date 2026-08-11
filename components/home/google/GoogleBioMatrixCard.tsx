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
import { HomeFonts } from '../../../constants/HomeTypography'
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

const RING_SIZE = 76
const STROKE_WIDTH = 6
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function GoogleBioMatrixCard({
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
  const animatedProgress = useSharedValue(0)

  useEffect(() => {
    animatedProgress.value = withTiming(progressRatio, { duration: 1000 })
  }, [progressRatio, animatedProgress])

  const strokeDashoffset = CIRCUMFERENCE * (1 - progressRatio)

  // Calculate live Google Bio-Balance score (70-98 base + minutes)
  const bioScore = Math.min(99, 72 + Math.min(25, minutesToday * 3 + currentStreak * 2))

  const handleMoodSelect = (id: HomeMoodPillId) => {
    if (Platform.OS !== 'web') {
      void Haptics.selectionAsync()
    }
    dispatch(logDailyCheckin(moodPillToCheckin(id)))
  }

  return (
    <View style={styles.cardContainer}>
      <LinearGradient
        colors={['rgba(26, 34, 53, 0.85)', 'rgba(18, 24, 38, 0.95)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardGradient}
      >
        {/* ── Top Header Row ──────────────────────────────────── */}
        <View style={styles.headerRow}>
          <View style={styles.titleWrap}>
            <Text style={styles.eyebrow}>GOOGLE VITAL MATRIX</Text>
            <Text style={styles.cardTitle}>Mind & Body Harmony</Text>
          </View>
          <TouchableOpacity
            style={styles.scoreBadge}
            onPress={onOpenCheckIn}
            activeOpacity={0.8}
          >
            <Icon name="sparkle" size={10} color="#34A853" />
            <Text style={styles.scoreText}>{bioScore}% Balance</Text>
          </TouchableOpacity>
        </View>

        {/* ── Core Metrics & SVG Ring ─────────────────────────── */}
        <View style={styles.metricsRow}>
          {/* Circular SVG Ring */}
          <View style={styles.ringWrapper}>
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
                stroke="#5CE1E6"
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
              <Text style={styles.ringMinNum}>{minutesToday}</Text>
              <Text style={styles.ringMinUnit}>/ {goalMinutes}m</Text>
            </View>
          </View>

          {/* Quick Stats Grid */}
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>PRACTICE TODAY</Text>
              <Text style={styles.statVal}>
                {minutesToday > 0 ? `${minutesToday} Mins` : '0 Mins Completed'}
              </Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statLabel}>WEEKLY CONSISTENCY</Text>
              <View style={styles.dotsRow}>
                {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => (
                  <View
                    key={dayNum}
                    style={[
                      styles.dayDot,
                      dayNum <= days7 && styles.dayDotActive,
                    ]}
                  />
                ))}
                <Text style={styles.dotsText}>{days7}/7 Days</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── Mood Pill Selector Section ─────────────────────── */}
        <View style={styles.moodSection}>
          <View style={styles.moodHeaderRow}>
            <Text style={styles.moodSectionTitle}>HOW ARE YOU FEELING RIGHT NOW?</Text>
            {onOpenCheckIn ? (
              <TouchableOpacity onPress={onOpenCheckIn} hitSlop={8}>
                <Text style={styles.fullCheckinLink}>Full log →</Text>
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
                  style={[styles.moodPill, active && styles.moodPillActive]}
                >
                  <Text
                    style={[
                      styles.moodPillText,
                      active && styles.moodPillTextActive,
                    ]}
                  >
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
    padding: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  titleWrap: { flex: 1 },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#8AB4F8',
  },
  cardTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    color: '#FFFFFF',
    marginTop: 2,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(52, 168, 83, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(52, 168, 83, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  scoreText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: '#81C995',
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.07)',
  },
  ringWrapper: {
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
  ringMinNum: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 20,
    color: '#FFFFFF',
  },
  ringMinUnit: {
    fontFamily: HomeFonts.medium,
    fontSize: 10,
    color: '#8A8FA3',
    marginTop: -2,
  },
  statsContainer: {
    flex: 1,
    gap: 10,
  },
  statBox: {},
  statLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 9,
    letterSpacing: 1.2,
    color: '#8A8FA3',
  },
  statVal: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#F3F4F6',
    marginTop: 2,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  dayDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  dayDotActive: {
    backgroundColor: '#5CE1E6',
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
  moodSectionTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 9,
    letterSpacing: 1.3,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  fullCheckinLink: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: '#8AB4F8',
  },
  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  moodPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
  },
  moodPillActive: {
    backgroundColor: 'rgba(167, 139, 250, 0.22)',
    borderColor: 'rgba(167, 139, 250, 0.55)',
  },
  moodPillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#D1D5DB',
  },
  moodPillTextActive: {
    color: '#FFFFFF',
  },
})
