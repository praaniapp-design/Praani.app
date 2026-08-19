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
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { DAY_PHASE_LABEL, DayPhase } from '../../../utils/homeTheme'
import { formatHomeDate } from '../../../utils/homeMoodPills'
import { Icon } from '../../ui/Icon'

type Props = {
  dayPhase: DayPhase
  displayName: string | null | undefined
  currentStreak: number
}

export function GoogleAmbientHeader({
  dayPhase,
  displayName,
  currentStreak,
}: Props): React.ReactElement {
  const greeting = DAY_PHASE_LABEL[dayPhase]
  const name = displayName?.trim() || 'Alex'

  // Dynamic ambient glow pulse
  const orbScale = useSharedValue(1)
  const orbOpacity = useSharedValue(0.4)

  useEffect(() => {
    orbScale.value = withRepeat(
      withSequence(withTiming(1.15, { duration: 4000 }), withTiming(0.95, { duration: 4000 })),
      -1,
      true
    )
    orbOpacity.value = withRepeat(
      withSequence(withTiming(0.65, { duration: 3500 }), withTiming(0.35, { duration: 3500 })),
      -1,
      true
    )
  }, [orbScale, orbOpacity])

  const orbStyle = useAnimatedStyle(() => ({
    transform: [{ scale: orbScale.value }],
    opacity: orbOpacity.value,
  }))

  return (
    <View style={styles.container}>
      {/* ── Google 4-Color Ambient Gemini Halo ──────────────── */}
      <Animated.View style={[styles.haloContainer, orbStyle]} pointerEvents="none">
        <View style={[styles.orb, styles.orbBlue]} />
        <View style={[styles.orb, styles.orbPurple]} />
        <View style={[styles.orb, styles.orbTeal]} />
      </Animated.View>

      {/* ── Top Bar Status & Streak ─────────────────────────── */}
      <View style={styles.topRow}>
        <View style={styles.bioSyncTag}>
          <View style={styles.liveDot} />
          <Icon name="sparkles" size={12} color="#4285F4" />
          <Text style={styles.bioSyncText}>GOOGLE BIOSYNC</Text>
        </View>

        {currentStreak >= 1 ? (
          <View style={styles.streakBadge}>
            <LinearGradient
              colors={['#FF6B00', '#FF2E00']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.streakIconBg}
            >
              <Icon name="flame" size={12} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.streakText}>{currentStreak}d Streak</Text>
          </View>
        ) : (
          <View style={styles.streakBadge}>
            <Icon name="sparkle" size={12} color="#A78BFA" />
            <Text style={styles.streakText}>Day 1 Journey</Text>
          </View>
        )}
      </View>

      {/* ── Greeting & Date ──────────────────────────────────── */}
      <View style={styles.greetingWrap}>
        <Text style={styles.greetingSub}>{greeting},</Text>
        <Text style={styles.nameText}>{name}</Text>
        <Text style={styles.dateText}>{formatHomeDate()}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginBottom: 16,
    paddingTop: 4,
  },
  haloContainer: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    pointerEvents: 'none',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orbBlue: {
    width: 160,
    height: 160,
    top: 0,
    right: 10,
    backgroundColor: '#4285F4',
    opacity: 0.25,
  },
  orbPurple: {
    width: 140,
    height: 140,
    top: 40,
    right: 60,
    backgroundColor: '#A78BFA',
    opacity: 0.2,
  },
  orbTeal: {
    width: 120,
    height: 120,
    top: 20,
    right: 0,
    backgroundColor: HomeStudioTheme.leaf,
    opacity: 0.18,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  bioSyncTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(66, 133, 244, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(66, 133, 244, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34A853',
  },
  bioSyncText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: HomeStudioTheme.leaf,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  streakIconBg: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#F3F4F6',
  },
  greetingWrap: {
    marginTop: 4,
  },
  greetingSub: {
    fontFamily: HomeFonts.regular,
    fontSize: 22,
    color: 'rgba(255, 255, 255, 0.65)',
    letterSpacing: -0.2,
  },
  nameText: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 38,
    color: '#FFFFFF',
    letterSpacing: -0.8,
    lineHeight: 44,
    marginTop: 2,
  },
  dateText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#8A8FA3',
    marginTop: 6,
  },
})
