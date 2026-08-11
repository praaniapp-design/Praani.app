import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { DAY_PHASE_LABEL, DayPhase } from '../../../utils/homeTheme'
import { formatHomeDate } from '../../../utils/homeMoodPills'
import { Icon } from '../../ui/Icon'

type Props = {
  dayPhase: DayPhase
  displayName: string | null | undefined
  currentStreak: number
}

export function SanctumHeader({
  dayPhase,
  displayName,
  currentStreak,
}: Props): React.ReactElement {
  const greeting = DAY_PHASE_LABEL[dayPhase]
  const name = displayName?.trim() || 'Friend'

  const glowScale = useSharedValue(1)
  const glowOpacity = useSharedValue(0.35)

  useEffect(() => {
    glowScale.value = withRepeat(
      withSequence(
        withTiming(1.12, { duration: 4500 }),
        withTiming(0.95, { duration: 4500 })
      ),
      -1,
      true
    )
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.55, { duration: 4000 }),
        withTiming(0.25, { duration: 4000 })
      ),
      -1,
      true
    )
  }, [glowScale, glowOpacity])

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
    opacity: glowOpacity.value,
  }))

  return (
    <View style={styles.container}>
      {/* ── Ambient Backlight Glow ────────────────────────────── */}
      <Animated.View style={[styles.ambientGlow, glowStyle]} pointerEvents="none">
        <View style={styles.glowSphere1} />
        <View style={styles.glowSphere2} />
      </Animated.View>

      {/* ── Top Bar Status & Streak ─────────────────────────── */}
      <View style={styles.topRow}>
        <View style={styles.dateTag}>
          <Text style={styles.dateText}>{formatHomeDate()}</Text>
        </View>

        {currentStreak >= 1 ? (
          <View style={styles.streakBadge}>
            <LinearGradient
              colors={['#F59E0B', '#EF4444']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.streakIconWrap}
            >
              <Icon name="flame" size={12} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.streakText}>{currentStreak} Day Streak</Text>
          </View>
        ) : (
          <View style={styles.streakBadge}>
            <View style={styles.dotGreen} />
            <Text style={styles.streakText}>Daily Reset Ready</Text>
          </View>
        )}
      </View>

      {/* ── Main Greeting ────────────────────────────────────── */}
      <View style={styles.greetingContainer}>
        <Text style={styles.greetingSub}>{greeting},</Text>
        <Text style={styles.nameText}>{name}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginBottom: 20,
    paddingTop: 4,
  },
  ambientGlow: {
    position: 'absolute',
    top: -50,
    right: -30,
    width: 220,
    height: 220,
    borderRadius: 110,
    pointerEvents: 'none',
  },
  glowSphere1: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#0D9488',
    opacity: 0.22,
    top: 0,
    right: 10,
  },
  glowSphere2: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#7C3AED',
    opacity: 0.18,
    top: 30,
    right: 50,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  dateTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  dateText: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.65)',
    letterSpacing: 0.2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
  },
  streakIconWrap: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotGreen: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
  },
  streakText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#F3F4F6',
  },
  greetingContainer: {
    marginTop: 2,
  },
  greetingSub: {
    fontFamily: DisplayFonts.regular,
    fontSize: 26,
    color: 'rgba(255, 255, 255, 0.6)',
    letterSpacing: -0.2,
  },
  nameText: {
    fontFamily: DisplayFonts.bold,
    fontSize: 42,
    color: '#FFFFFF',
    letterSpacing: -0.8,
    lineHeight: 46,
    marginTop: 2,
  },
})
