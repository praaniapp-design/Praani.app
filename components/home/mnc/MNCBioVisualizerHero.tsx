import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect } from 'react'
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { DAY_PHASE_LABEL, DayPhase } from '../../../utils/homeTheme'
import { Icon } from '../../ui/Icon'

type Props = {
  dayPhase: DayPhase
  displayName: string | null | undefined
  currentStreak: number
  minutesToday: number
  goalMinutes: number
  onStartMainSession: () => void
  onOpenCheckIn: () => void
}

export function MNCBioVisualizerHero({
  dayPhase,
  displayName,
  currentStreak,
  minutesToday,
  goalMinutes,
  onStartMainSession,
  onOpenCheckIn,
}: Props): React.ReactElement {
  const name = displayName?.trim() || 'Alex'
  const greeting = DAY_PHASE_LABEL[dayPhase]

  // Liquid breathing animation for central glowing core
  const pulseScale = useSharedValue(1)
  const pulseGlow = useSharedValue(0.4)

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.22, { duration: 3200 }),
        withTiming(0.92, { duration: 3200 })
      ),
      -1,
      true
    )
    pulseGlow.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 2800 }),
        withTiming(0.35, { duration: 2800 })
      ),
      -1,
      true
    )
  }, [pulseScale, pulseGlow])

  const coreAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }))

  const glowAnimStyle = useAnimatedStyle(() => ({
    opacity: pulseGlow.value,
  }))

  const handleOrbPress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
    }
    onStartMainSession()
  }

  return (
    <View style={styles.container}>
      {/* ── Top MNC Header Capsule Bar ─────────────────────── */}
      <View style={styles.topCapsuleBar}>
        <View style={styles.profileCapsule}>
          <View style={styles.statusDot} />
          <Text style={styles.profileText}>{name}</Text>
        </View>

        <TouchableOpacity style={styles.streakCapsule} onPress={onOpenCheckIn} activeOpacity={0.8}>
          <Icon name="flame" size={13} color="#F59E0B" />
          <Text style={styles.streakNum}>{currentStreak}d Streak</Text>
        </TouchableOpacity>
      </View>

      {/* ── Central Living Bio-Orb Visualizer ───────────────── */}
      <View style={styles.orbCenterStage}>
        {/* Outer ambient aura ring */}
        <Animated.View style={[styles.ambientAura, glowAnimStyle]} pointerEvents="none" />

        {/* Interactive Pulsing Core */}
        <TouchableOpacity
          onPress={handleOrbPress}
          activeOpacity={0.9}
          style={styles.orbTouchable}
        >
          <Animated.View style={[styles.orbCoreWrap, coreAnimStyle]}>
            <LinearGradient
              colors={['#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.orbGradient}
            >
              <View style={styles.innerGlassRing}>
                <Icon name="play" size={26} color="#FFFFFF" />
              </View>
            </LinearGradient>
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* ── Headline & One-Tap Action Subtitle ─────────────── */}
      <View style={styles.heroTextSection}>
        <Text style={styles.phaseLabel}>{greeting.toUpperCase()} • READY TO RE-CENTER</Text>
        <Text style={styles.mainTitle}>Tap to begin your daily reset</Text>

        <View style={styles.progressRow}>
          <Text style={styles.progressText}>
            {minutesToday} of {goalMinutes} mins practice today
          </Text>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(100, (minutesToday / goalMinutes) * 100)}%` },
              ]}
            />
          </View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 28,
    paddingTop: 8,
  },
  topCapsuleBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  profileCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  profileText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  streakCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  streakNum: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: '#FBBF24',
  },
  orbCenterStage: {
    position: 'relative',
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  ambientAura: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#3B82F6',
    filter: 'blur(30px)',
  },
  orbTouchable: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbCoreWrap: {
    width: 140,
    height: 140,
    borderRadius: 70,
    padding: 3,
  },
  orbGradient: {
    flex: 1,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerGlassRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 4,
  },
  heroTextSection: {
    alignItems: 'center',
    marginTop: 16,
  },
  phaseLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 2,
    color: '#06B6D4',
  },
  mainTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 26,
    color: '#FFFFFF',
    letterSpacing: -0.4,
    marginTop: 4,
    textAlign: 'center',
  },
  progressRow: {
    alignItems: 'center',
    marginTop: 10,
    width: 240,
  },
  progressText: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: '#8A8FA3',
    marginBottom: 6,
  },
  progressBarTrack: {
    width: '100%',
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#06B6D4',
    borderRadius: 3,
  },
})
