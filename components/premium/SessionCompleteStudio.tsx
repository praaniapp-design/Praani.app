import React, { useEffect } from 'react'
import { AccessibilityInfo, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'

const COACH_NOTE: Record<'yoga' | 'breathe' | 'meditate' | 'sound', string> = {
  yoga: 'Move gently for the next few minutes — let the body keep what it just found.',
  breathe: 'Notice your shoulders and jaw. Carry this slower rhythm into whatever is next.',
  meditate: 'No need to rush back. Let the quiet sit with you a moment longer.',
  sound: 'Ease back in slowly — your attention is rested, spend it well.',
}

type Props = {
  title: string
  durationMinutes: number
  streak?: number
  modality: 'yoga' | 'breathe' | 'meditate' | 'sound'
  onRestart: () => void
  onExit: () => void
  exitLabel?: string
}

export function SessionCompleteStudio({
  title,
  durationMinutes,
  streak = 0,
  modality,
  onRestart,
  onExit,
  exitLabel = 'Back',
}: Props) {
  const fade = useSharedValue(0)
  const rise = useSharedValue(16)
  const fadeLate = useSharedValue(0)

  useEffect(() => {
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }
    let cancelled = false
    const run = async () => {
      const reduce = await AccessibilityInfo.isReduceMotionEnabled()
      if (cancelled) {
        return
      }
      if (reduce) {
        fade.value = 1
        rise.value = 0
        fadeLate.value = 1
      } else {
        fade.value = withTiming(1, { duration: 450 })
        rise.value = withTiming(0, { duration: 450 })
        fadeLate.value = withDelay(250, withTiming(1, { duration: 500 }))
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [fade, rise, fadeLate])

  const heroAnim = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ translateY: rise.value }],
  }))
  const lateAnim = useAnimatedStyle(() => ({ opacity: fadeLate.value }))

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <LinearGradient
        colors={['#F4F8F5', HomeStudioTheme.canvas, HomeStudioTheme.canvas]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={styles.glow} />
      <Animated.View style={[styles.heroBlock, heroAnim]}>
        <View style={styles.checkWrap}>
          <Icon name="checkmark-circle" size={56} color={HomeStudioTheme.forest} />
        </View>
        <Text style={styles.eyebrow}>SESSION COMPLETE</Text>
        <Text style={styles.title}>Well done</Text>
        <Text style={styles.sub}>
          {title} · {durationMinutes} min
        </Text>
      </Animated.View>

      <Animated.View style={[styles.body, lateAnim]}>
        {streak > 0 ? (
          <View style={styles.streakCard}>
            <Icon name="flame" size={18} color={HomeStudioTheme.forest} />
            <View style={styles.streakTextWrap}>
              <Text style={styles.streakValue}>{streak}-day streak</Text>
              <Text style={styles.streakHint}>
                Short sessions, done often, are what change things
              </Text>
            </View>
          </View>
        ) : null}

        <View style={styles.coachBlock}>
          <Text style={styles.coachEyebrow}>COACH&rsquo;S NOTE</Text>
          <Text style={styles.coachText}>{COACH_NOTE[modality]}</Text>
        </View>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={onExit}
          accessibilityRole="button"
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={HomeStudioTheme.playGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.primaryGradient}
          >
            <Text style={styles.primaryText}>{exitLabel}</Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity onPress={onRestart} style={styles.exitBtn} accessibilityRole="button">
          <Text style={styles.exitText}>Practice again</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: HomeStudioTheme.canvas,
  },
  glow: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: HomeStudioTheme.accentWash,
    top: '16%',
  },
  heroBlock: {
    alignItems: 'center',
  },
  checkWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 2,
    color: HomeStudioTheme.textSecondary,
    marginTop: 18,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 38,
    color: HomeStudioTheme.ink,
    letterSpacing: -0.5,
    marginTop: 8,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    marginTop: 8,
  },
  body: {
    width: '100%',
    alignItems: 'center',
    marginTop: 28,
  },
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: HomeStudioTheme.cream,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginBottom: 20,
    width: '100%',
    ...PraaniTheme.shadowCard,
  },
  streakTextWrap: { flex: 1 },
  streakValue: {
    fontFamily: NumericFonts.bold,
    fontSize: 16,
    color: HomeStudioTheme.ink,
  },
  streakHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    marginTop: 2,
  },
  coachBlock: {
    width: '100%',
    marginBottom: 24,
    minHeight: 96,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  coachEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.6,
    color: HomeStudioTheme.forest,
    marginBottom: 8,
    textAlign: 'center',
  },
  coachText: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 22,
    textAlign: 'center',
  },
  primaryBtn: {
    borderRadius: 999,
    width: '100%',
    overflow: 'hidden',
    ...PraaniTheme.shadowCard,
  },
  primaryGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 999,
  },
  primaryText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: HomeStudioTheme.cream,
  },
  exitBtn: {
    paddingVertical: 16,
    marginTop: 4,
  },
  exitText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
  },
})
