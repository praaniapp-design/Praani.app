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
import AppTheme from '../../constants/AppTheme'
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
      <View style={styles.glow} />
      <Animated.View style={[styles.heroBlock, heroAnim]}>
        <Icon name="checkmark-circle" size={64} color={AppTheme.dark.accentTeal} />
        <Text style={styles.eyebrow}>SESSION COMPLETE</Text>
        <Text style={styles.title}>Well done</Text>
        <Text style={styles.sub}>
          {title} · {durationMinutes} min
        </Text>
      </Animated.View>

      <Animated.View style={[styles.body, lateAnim]}>
        {streak > 0 ? (
          <View style={styles.streakCard}>
            <Icon name="flame" size={18} color={AppTheme.hub.journeyGold} />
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

        <TouchableOpacity style={styles.primaryBtn} onPress={onExit} accessibilityRole="button">
          <Text style={styles.primaryText}>{exitLabel}</Text>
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
    backgroundColor: AppTheme.dark.background,
  },
  glow: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(107, 143, 238, 0.15)',
    top: '18%',
  },
  heroBlock: {
    alignItems: 'center',
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 2,
    color: AppTheme.dark.textMuted,
    marginTop: 18,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 38,
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginTop: 8,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.dark.textSecondary,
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
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginBottom: 20,
    width: '100%',
  },
  streakTextWrap: { flex: 1 },
  streakValue: {
    fontFamily: NumericFonts.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  streakHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: AppTheme.dark.textMuted,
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
    color: AppTheme.dark.accentTeal,
    marginBottom: 8,
    textAlign: 'center',
  },
  coachText: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.dark.textSecondary,
    lineHeight: 22,
    textAlign: 'center',
  },
  primaryBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
  },
  primaryText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#12241F',
  },
  exitBtn: {
    paddingVertical: 16,
    marginTop: 4,
  },
  exitText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.dark.textMuted,
  },
})
