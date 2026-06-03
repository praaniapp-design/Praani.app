import * as Haptics from 'expo-haptics'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { AccessibilityInfo, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import type { StackNavigationProp } from '@react-navigation/stack'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { logDailyCheckin } from '../../redux/moodSlice'
import { dismissSocialProof } from '../../redux/homePrefsSlice'
import type { MainStackParamList } from '../../types'
import {
  aggregateResettingCount,
  buildPrescription,
  navigatePrescription,
  quickFeelingToCheckin,
} from '../../utils/homePrescription'
import type { Prescription, QuickFeeling } from '../../utils/homePrescription'
import { getDayPhase } from '../../utils/homeTheme'
import type { DailyCheckin } from '../../redux/moodSlice'
import type { OnboardingGoal } from '../../redux/moodSlice'

type Props = {
  navigation: StackNavigationProp<MainStackParamList>
  todayCheckin: DailyCheckin | undefined
  checkinCount: number
  onboardingGoal: OnboardingGoal | null
  isFirstHomeVisit: boolean
  socialProofDismissed: boolean
  onChooseSomethingElse: () => void
}

const FEELINGS: { id: QuickFeeling; label: string }[] = [
  { id: 'wired', label: 'Wired' },
  { id: 'flat', label: 'Flat' },
  { id: 'ok', label: 'OK' },
]

export function HomePrescriptionCard({
  navigation,
  todayCheckin,
  checkinCount,
  onboardingGoal,
  isFirstHomeVisit,
  socialProofDismissed,
  onChooseSomethingElse,
}: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const [pickedFeeling, setPickedFeeling] = useState<QuickFeeling | null>(null)
  const phase = useMemo(() => getDayPhase(), [])
  const hour = useMemo(() => new Date().getHours(), [])

  const needsFeeling = !todayCheckin && !pickedFeeling

  const effectiveStress =
    todayCheckin?.stress ?? (pickedFeeling ? quickFeelingToCheckin(pickedFeeling).stress : null)
  const effectiveNeed =
    todayCheckin?.primaryNeed ??
    (pickedFeeling ? quickFeelingToCheckin(pickedFeeling).primaryNeed : null)

  const prescription: Prescription = useMemo(
    () =>
      buildPrescription({
        phase,
        hour,
        todayStress: effectiveStress,
        todayPrimaryNeed: effectiveNeed,
        checkinCount,
        onboardingGoal,
        isFirstHomeVisit: isFirstHomeVisit && !todayCheckin && !pickedFeeling,
      }),
    [
      phase,
      hour,
      effectiveStress,
      effectiveNeed,
      checkinCount,
      onboardingGoal,
      isFirstHomeVisit,
      todayCheckin,
      pickedFeeling,
    ]
  )

  const cardOpacity = useSharedValue(0)
  const cardY = useSharedValue(12)

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      const reduce = await AccessibilityInfo.isReduceMotionEnabled()
      if (cancelled) return
      if (reduce) {
        cardOpacity.value = 1
        cardY.value = 0
      } else {
        cardOpacity.value = withTiming(1, { duration: 400 })
        cardY.value = withTiming(0, { duration: 400 })
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [cardOpacity, cardY])

  const cardAnim = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardY.value }],
  }))

  const onPickFeeling = useCallback(
    (feeling: QuickFeeling) => {
      if (Platform.OS !== 'web') {
        void Haptics.selectionAsync()
      }
      setPickedFeeling(feeling)
      const payload = quickFeelingToCheckin(feeling)
      dispatch(logDailyCheckin(payload))
    },
    [dispatch]
  )

  const onStart = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    navigatePrescription(navigation, prescription.recommendation)
  }, [navigation, prescription.recommendation])

  const socialCount = aggregateResettingCount(hour)
  const showSocialProof =
    !socialProofDismissed && !needsFeeling && (checkinCount >= 3 || (effectiveStress ?? 0) >= 6)

  const cardTone = prescription.isStressAdaptive ? styles.cardStress : styles.cardDefault

  return (
    <Animated.View style={[styles.card, cardTone, cardAnim]} accessibilityRole="summary">
      <Text style={[styles.headline, prescription.isStressAdaptive && styles.headlineOnDark]}>
        {prescription.headline}
      </Text>
      {prescription.stressNote ? (
        <Text style={[styles.stressNote, prescription.isStressAdaptive && styles.subOnDark]}>
          {prescription.stressNote}
        </Text>
      ) : null}

      {!needsFeeling ? (
        <>
          <Text style={[styles.title, prescription.isStressAdaptive && styles.titleOnDark]}>
            {prescription.title}
          </Text>
          <Text style={[styles.benefit, prescription.isStressAdaptive && styles.subOnDark]}>
            {prescription.benefit}
          </Text>
          <Text style={[styles.duration, prescription.isStressAdaptive && styles.durationOnDark]}>
            {prescription.durationLabel}
          </Text>

          <TouchableOpacity
            style={[styles.startBtn, prescription.isStressAdaptive && styles.startBtnStress]}
            onPress={onStart}
            activeOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel={`Start ${prescription.title}`}
          >
            <Text style={styles.startBtnText}>Start</Text>
          </TouchableOpacity>

          {showSocialProof ? (
            <View style={styles.socialRow}>
              <Text style={[styles.socialText, prescription.isStressAdaptive && styles.subOnDark]}>
                {socialCount.toLocaleString()} Linda members are resetting right now
              </Text>
              <TouchableOpacity
                onPress={() => dispatch(dismissSocialProof())}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.socialDismiss}>Dismiss</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <TouchableOpacity onPress={onChooseSomethingElse} style={styles.altLink}>
            <Text style={[styles.altLinkText, prescription.isStressAdaptive && styles.subOnDark]}>
              or choose something else →
            </Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.title}>{prescription.title}</Text>
          <Text style={styles.benefit}>{prescription.benefit}</Text>
          <Text style={styles.feelingQ}>How do you feel right now?</Text>
          <View style={styles.feelingRow}>
            {FEELINGS.map((f) => (
              <TouchableOpacity
                key={f.id}
                style={styles.feelingChip}
                onPress={() => onPickFeeling(f.id)}
                accessibilityRole="button"
                accessibilityLabel={f.label}
              >
                <Text style={styles.feelingChipText}>{f.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.caption}>All sessions free. No account needed.</Text>
        </>
      )}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    minHeight: 280,
    justifyContent: 'flex-end',
    ...AppTheme.shadows.card,
  },
  cardDefault: {
    backgroundColor: AppTheme.hub.surface,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
  },
  cardStress: {
    backgroundColor: '#1C1917',
    borderWidth: 0,
  },
  headline: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: AppTheme.hub.textSecondary,
    marginBottom: 8,
  },
  headlineOnDark: {
    color: 'rgba(255,255,255,0.72)',
  },
  stressNote: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    marginBottom: 12,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 26,
    color: AppTheme.hub.text,
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  titleOnDark: {
    color: '#FFFFFF',
  },
  benefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.hub.textSecondary,
    lineHeight: 22,
    marginBottom: 4,
  },
  subOnDark: {
    color: 'rgba(255,255,255,0.7)',
  },
  duration: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: AppTheme.hub.textMuted,
    marginBottom: 20,
  },
  durationOnDark: {
    color: AppTheme.dark.accentTeal,
  },
  startBtn: {
    backgroundColor: AppTheme.hub.text,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  startBtnStress: {
    backgroundColor: AppTheme.dark.accentTeal,
  },
  startBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8,
  },
  socialText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: AppTheme.hub.textMuted,
    lineHeight: 15,
  },
  socialDismiss: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: AppTheme.hub.textMuted,
  },
  altLink: {
    marginTop: 14,
    alignSelf: 'flex-start',
  },
  altLinkText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textMuted,
  },
  feelingQ: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: AppTheme.hub.text,
    marginTop: 16,
    marginBottom: 12,
  },
  feelingRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  feelingChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: AppTheme.hub.surfaceMuted,
    borderWidth: 1,
    borderColor: AppTheme.hub.border,
    alignItems: 'center',
  },
  feelingChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.text,
  },
  caption: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: AppTheme.hub.textMuted,
    marginTop: 4,
  },
})
