import React, { useEffect, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as Haptics from 'expo-haptics'
import AppTheme from '../../constants/AppTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { logSessionMood } from '../../redux/moodSlice'
import type { SessionMoodEmoji } from '../../redux/moodSlice'

const MOOD_OPTIONS: { id: SessionMoodEmoji; label: string }[] = [
  { id: 'calm', label: '😌' },
  { id: 'tense', label: '😤' },
  { id: 'tired', label: '😴' },
  { id: 'grateful', label: '🙏' },
  { id: 'energized', label: '⚡' },
]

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
  const dispatch = useAppDispatch()
  const [showMood, setShowMood] = useState(true)

  useEffect(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  }, [])

  const onMood = (emoji: SessionMoodEmoji) => {
    dispatch(logSessionMood({ emoji, modality }))
    setShowMood(false)
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.glow} />
      <Icon name="checkmark-circle" size={72} color={AppTheme.dark.accentTeal} />
      <Text style={styles.eyebrow}>SESSION COMPLETE</Text>
      <Text style={styles.title}>Well done</Text>
      <Text style={styles.sub}>
        {title} · {durationMinutes} min
      </Text>

      {streak > 0 ? (
        <View style={styles.streakCard}>
          <Text style={styles.streakValue}>{streak} day streak</Text>
          <Text style={styles.streakHint}>Consistency builds recovery</Text>
        </View>
      ) : null}

      {showMood ? (
        <View style={styles.moodBlock}>
          <Text style={styles.moodLabel}>How do you feel now?</Text>
          <View style={styles.moodRow}>
            {MOOD_OPTIONS.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={styles.moodBtn}
                onPress={() => onMood(m.id)}
                accessibilityLabel={m.id}
              >
                <Text style={styles.moodEmoji}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : null}

      <TouchableOpacity style={styles.primaryBtn} onPress={onRestart}>
        <Text style={styles.primaryText}>Practice again</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onExit} style={styles.exitBtn}>
        <Text style={styles.exitText}>{exitLabel}</Text>
      </TouchableOpacity>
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
    top: '20%',
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 2,
    color: AppTheme.dark.accentTeal,
    marginTop: 16,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 36,
    color: '#fff',
    marginTop: 8,
    marginBottom: 6,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.dark.textSecondary,
    marginBottom: 20,
  },
  streakCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  streakValue: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 22,
    color: AppTheme.hub.journeyGold,
  },
  streakHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.dark.textMuted,
    marginTop: 4,
  },
  moodBlock: { width: '100%', marginBottom: 16 },
  moodLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.dark.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  moodBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodEmoji: { fontSize: 24 },
  primaryBtn: {
    backgroundColor: AppTheme.colors.brand.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 999,
    marginBottom: 12,
  },
  primaryText: { fontFamily: HomeFonts.bold, fontSize: 16, color: '#fff' },
  exitBtn: { padding: 12 },
  exitText: { fontFamily: HomeFonts.medium, fontSize: 15, color: AppTheme.dark.textMuted },
})
