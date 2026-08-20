import React, { useEffect } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated'
import Svg, { Circle } from 'react-native-svg'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

type Props = {
  minutesToday: number
  goalMinutes?: number
  currentStreak: number
  daysThisWeek: number
  compact?: boolean
}

const { size: RING_SIZE, stroke: STROKE_WIDTH } = HomeStudioTheme.ring
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function StudioVitalStrip({
  minutesToday,
  goalMinutes = 10,
  currentStreak,
  daysThisWeek,
  compact = false,
}: Props): React.ReactElement {
  const progressRatio = Math.min(1, minutesToday / goalMinutes)
  const targetOffset = CIRCUMFERENCE * (1 - progressRatio)
  const pctLabel = `${Math.round(progressRatio * 100)}%`
  const statusLabel = progressRatio >= 1 ? 'Complete' : progressRatio > 0 ? 'In progress' : 'Begin'

  const animOffset = useSharedValue(CIRCUMFERENCE)
  useEffect(() => {
    animOffset.value = withTiming(targetOffset, { duration: 800 })
  }, [targetOffset])

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: animOffset.value,
  }))

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.eyebrow}>TODAY PROGRESS</Text>
          <Text style={styles.headerRight}>
            {minutesToday} of {goalMinutes} minutes
          </Text>
        </View>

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
            <AnimatedCircle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              stroke={HomeStudioTheme.ring.fill}
              strokeWidth={STROKE_WIDTH}
              fill="none"
              strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              animatedProps={animatedProps}
              strokeLinecap="round"
              rotation={-90}
              origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
            />
          </Svg>
          <View style={styles.ringCenter}>
            <Text style={styles.ringPct}>{pctLabel}</Text>
            <Text style={styles.ringStatus}>{statusLabel}</Text>
          </View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 28,
    marginBottom: 4,
  },
  wrapCompact: {
    marginTop: 16,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#EAECE7',
    backgroundColor: '#FFFFFF',
    padding: 20,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#1A2B25',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.06,
        shadowRadius: 24,
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 16px rgba(26,43,37,0.06)' },
      default: {},
    }),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    marginBottom: 16,
  },
  eyebrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: '#2E5E4E',
    textTransform: 'uppercase',
  },
  headerRight: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textSecondary,
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ringCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  ringPct: {
    fontFamily: DisplayFonts.bold,
    fontSize: 24,
    color: HomeStudioTheme.ink,
    lineHeight: 24,
    textAlign: 'center',
  },
  ringStatus: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 12,
    marginTop: 0,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
})
