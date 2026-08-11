import * as Haptics from 'expo-haptics'
import React, { useCallback, useMemo } from 'react'
import { Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import type { DailyCheckin } from '../../../redux/moodSlice'
import { logDailyCheckin } from '../../../redux/moodSlice'
import type { MainStackParamList } from '../../../types'
import {
  checkinToMoodPill,
  HOME_MOOD_PILLS,
  moodPillToCheckin,
} from '../../../utils/homeMoodPills'
import type { HomeMoodPillId } from '../../../utils/homeMoodPills'
import { recommendFromMoodPill } from '../../../utils/wellnessRecommender'
import { Icon } from '../../ui/Icon'

type Props = {
  todayCheckin: DailyCheckin | undefined
  onFullCheckIn: () => void
  onStartRecommendation: (route: keyof MainStackParamList, params?: object) => void
}

export function StudioMoodCheckIn({
  todayCheckin,
  onFullCheckIn,
  onStartRecommendation,
}: Props): React.ReactElement {
  const dispatch = useAppDispatch()

  const activeId = useMemo(
    () => (todayCheckin ? checkinToMoodPill(todayCheckin) : null),
    [todayCheckin]
  )

  const recommendation = useMemo(() => {
    if (!activeId) return null
    return recommendFromMoodPill(activeId, new Date().getHours())
  }, [activeId])

  const onPick = useCallback(
    (id: HomeMoodPillId) => {
      if (Platform.OS !== 'web') {
        void Haptics.selectionAsync()
      }
      dispatch(logDailyCheckin(moodPillToCheckin(id)))
    },
    [dispatch]
  )

  const startRec = useCallback(() => {
    if (!recommendation) return
    onStartRecommendation(recommendation.route, recommendation.params as object | undefined)
  }, [onStartRecommendation, recommendation])

  return (
    <View style={styles.wrap}>
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.label}>MOOD</Text>
          <Text style={styles.title}>How are you feeling?</Text>
        </View>
        <TouchableOpacity onPress={onFullCheckIn} hitSlop={8} accessibilityRole="button">
          <Text style={styles.fullLink}>Full check-in</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.pills}>
        {HOME_MOOD_PILLS.map((pill) => {
          const active = activeId === pill.id
          return (
            <Pressable
              key={pill.id}
              onPress={() => onPick(pill.id)}
              style={[styles.pill, active && styles.pillActive]}
              accessibilityRole="button"
              accessibilityLabel={pill.label}
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{pill.label}</Text>
            </Pressable>
          )
        })}
      </View>

      {recommendation ? (
        <TouchableOpacity
          style={styles.recCard}
          onPress={startRec}
          activeOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel={`Start ${recommendation.title}`}
        >
          <Text style={styles.recEyebrow}>FOR YOU TODAY</Text>
          <Text style={styles.recTitle}>{recommendation.title}</Text>
          <Text style={styles.recSub}>{recommendation.subtitle}</Text>
          <View style={styles.recCtaRow}>
            <Text style={styles.recCta}>Start now</Text>
            <Icon name="chevron-forward" size={16} color={HomeStudioTheme.accent} />
          </View>
        </TouchableOpacity>
      ) : (
        <Text style={styles.hint}>Pick a mood to get a session matched to today.</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 28,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: HomeStudioTheme.accent,
    marginBottom: 4,
  },
  title: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: HomeStudioTheme.textPrimary,
    letterSpacing: -0.2,
  },
  fullLink: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    marginTop: 16,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: HomeStudioTheme.pillRadius,
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.glassSurface,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
  },
  pillActive: {
    backgroundColor: 'rgba(92,225,230,0.16)',
    borderColor: 'rgba(92,225,230,0.55)',
  },
  pillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
  },
  pillTextActive: {
    color: HomeStudioTheme.textPrimary,
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textMuted,
    marginTop: 14,
    lineHeight: 18,
  },
  recCard: {
    marginTop: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    backgroundColor: HomeStudioTheme.glassSurface,
    padding: 16,
  },
  recEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: HomeStudioTheme.accent,
    marginBottom: 6,
  },
  recTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: HomeStudioTheme.textPrimary,
    letterSpacing: -0.2,
  },
  recSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  recCtaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 12,
  },
  recCta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.accent,
  },
})
