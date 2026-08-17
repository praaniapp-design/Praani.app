import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { HomeFonts, NumericFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { Icon } from '../../ui/Icon'

type Props = {
  minutesToday: number
  goalMinutes?: number
  currentStreak: number
  daysThisWeek: number
}

const { size: RING_SIZE, stroke: STROKE_WIDTH } = HomeStudioTheme.ring
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function StudioVitalStrip({
  minutesToday,
  goalMinutes = 10,
  currentStreak,
  daysThisWeek,
}: Props): React.ReactElement {
  const progressRatio = Math.min(1, minutesToday / goalMinutes)
  const strokeDashoffset = CIRCUMFERENCE * (1 - progressRatio)

  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={['rgba(18, 42, 36, 0.92)', 'rgba(11, 20, 18, 0.96)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.ringWrap}>
          <Svg width={RING_SIZE} height={RING_SIZE}>
            <Circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              stroke={HomeStudioTheme.ring.track}
              strokeWidth={STROKE_WIDTH}
              fill="none"
            />
            <Circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              stroke={HomeStudioTheme.ring.fill}
              strokeWidth={STROKE_WIDTH}
              fill="none"
              strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              rotation={-90}
              origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
            />
          </Svg>
          <View style={styles.ringCenter}>
            <Text style={styles.ringMinutes}>{minutesToday}</Text>
            <Text style={styles.ringUnit}>min</Text>
          </View>
        </View>

        <View style={styles.copy}>
          <Text style={styles.eyebrow}>{HomeStudioTheme.copy.vitalEyebrow}</Text>
          <Text style={styles.title}>
            {minutesToday} of {goalMinutes} minutes
          </Text>
          <View style={styles.metaRow}>
            {currentStreak >= 1 ? (
              <View style={styles.metaItem}>
                <Icon name="flame-outline" size={12} color={HomeStudioTheme.cream} />
                <Text style={styles.metaText}>
                  {currentStreak} day{currentStreak === 1 ? '' : 's'} streak
                </Text>
              </View>
            ) : null}
            {daysThisWeek > 0 ? (
              <View style={styles.metaItem}>
                <Icon name="calendar-outline" size={12} color={HomeStudioTheme.textMuted} />
                <Text style={styles.metaText}>
                  {daysThisWeek} day{daysThisWeek === 1 ? '' : 's'} this week
                </Text>
              </View>
            ) : null}
            {currentStreak < 1 && daysThisWeek < 1 ? (
              <Text style={styles.metaHint}>Start with one short session today</Text>
            ) : null}
          </View>
        </View>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 28,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: HomeStudioTheme.cardRadius,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)' },
      default: {},
    }),
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringMinutes: {
    fontFamily: NumericFonts.bold,
    fontSize: 18,
    color: HomeStudioTheme.textPrimary,
    lineHeight: 20,
  },
  ringUnit: {
    fontFamily: HomeFonts.medium,
    fontSize: 10,
    color: HomeStudioTheme.textMuted,
    marginTop: -2,
  },
  copy: {
    flex: 1,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.3,
    color: HomeStudioTheme.textMuted,
    marginBottom: 4,
  },
  title: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: HomeStudioTheme.textPrimary,
    marginBottom: 8,
  },
  metaRow: {
    gap: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textSecondary,
  },
  metaHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    lineHeight: 16,
  },
})
