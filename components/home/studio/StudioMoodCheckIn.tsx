import * as Haptics from 'expo-haptics'
import React, { useCallback, useMemo } from 'react'
import { Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { flowStepsSummary } from '../../../data/resetProtocols'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import type { DailyCheckin } from '../../../redux/moodSlice'
import { logDailyCheckin } from '../../../redux/moodSlice'
import type { MainStackParamList } from '../../../types'
import { checkinToMoodPill, HOME_MOOD_PILLS, moodPillToCheckin } from '../../../utils/homeMoodPills'
import type { HomeMoodPillId } from '../../../utils/homeMoodPills'
import { getMoodPrescription } from '../../../utils/moodFlowEngine'
import type { MoodFlow } from '../../../data/moodFlows'
import { Icon } from '../../ui/Icon'
import { HomeLeafButton } from './HomeLeafButton'

type Props = {
  todayCheckin: DailyCheckin | undefined
  onFullCheckIn: () => void
  onStartMoodFlow: (flow: MoodFlow) => void
  onStartRecommendation: (route: keyof MainStackParamList, params?: object) => void
}

export function StudioMoodCheckIn({
  todayCheckin,
  onFullCheckIn,
  onStartMoodFlow,
  onStartRecommendation,
}: Props): React.ReactElement {
  const dispatch = useAppDispatch()

  const activeId = useMemo(
    () => (todayCheckin ? checkinToMoodPill(todayCheckin) : null),
    [todayCheckin]
  )

  const prescription = useMemo(() => {
    if (!todayCheckin || !activeId) return null
    return getMoodPrescription({
      checkin: { ...todayCheckin, pillId: activeId },
      hour: new Date().getHours(),
    })
  }, [activeId, todayCheckin])

  const onPick = useCallback(
    (id: HomeMoodPillId) => {
      if (Platform.OS !== 'web') {
        void Haptics.selectionAsync()
      }
      const base = moodPillToCheckin(id)
      const rx = getMoodPrescription({
        checkin: { ...base, pillId: id },
        hour: new Date().getHours(),
      })
      dispatch(
        logDailyCheckin({
          ...base,
          prescribedFlowId: rx.flow.id,
        })
      )
    },
    [dispatch]
  )

  const startFlow = useCallback(() => {
    if (!prescription) return
    onStartMoodFlow(prescription.flow)
  }, [onStartMoodFlow, prescription])

  const startQuick = useCallback(() => {
    if (!prescription) return
    onStartRecommendation(prescription.quick.route, prescription.quick.params as object | undefined)
  }, [onStartRecommendation, prescription])

  return (
    <View style={styles.wrap}>
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.label}>MOOD</Text>
          <Text style={styles.title}>How are you feeling?</Text>
        </View>
        <TouchableOpacity
          onPress={onFullCheckIn}
          hitSlop={8}
          style={styles.fullLinkBtn}
          accessibilityRole="button"
        >
          <Text style={styles.fullLink}>Full check-in</Text>
          <Icon name="chevron-forward" size={14} color={HomeStudioTheme.leaf} />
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
              <Icon
                name={pill.icon}
                size={13}
                color={active ? HomeStudioTheme.leaf : HomeStudioTheme.textSecondary}
              />
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{pill.label}</Text>
            </Pressable>
          )
        })}
      </View>

      {prescription ? (
        <View style={styles.recCard}>
          <Text style={styles.recEyebrow}>FOR YOU TODAY</Text>
          <Text style={styles.recTitle}>{prescription.flow.title}</Text>
          <Text style={styles.recSub}>{prescription.flow.intent}</Text>
          <Text style={styles.recMeta}>
            {prescription.flow.totalMinutesLabel} · {flowStepsSummary(prescription.flow.steps)}
          </Text>

          <View style={styles.recCtaWrap}>
            <HomeLeafButton
              label="Start mood flow"
              onPress={startFlow}
              accessibilityLabel={`Start ${prescription.flow.title}`}
            />
          </View>

          <TouchableOpacity
            onPress={startQuick}
            accessibilityRole="button"
            accessibilityLabel={`Quick session ${prescription.quick.title}`}
            hitSlop={6}
          >
            <Text style={styles.quickLink}>Quick only · {prescription.quick.title}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={styles.hint}>Pick a mood to get a flow matched to how you feel.</Text>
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
    color: HomeStudioTheme.leaf,
    marginBottom: 4,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: HomeStudioTheme.textPrimary,
    letterSpacing: -0.3,
  },
  fullLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 18,
  },
  fullLink: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: HomeStudioTheme.pillRadius,
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.glassSurface,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
  },
  pillActive: {
    backgroundColor: 'rgba(74, 222, 128, 0.12)',
    borderColor: HomeStudioTheme.leaf,
  },
  pillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
  },
  pillTextActive: {
    color: HomeStudioTheme.leaf,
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
    color: HomeStudioTheme.leaf,
    marginBottom: 6,
  },
  recTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 20,
    color: HomeStudioTheme.textPrimary,
    letterSpacing: -0.3,
  },
  recSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  recMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    marginTop: 8,
    lineHeight: 16,
  },
  recCtaWrap: {
    marginTop: 14,
  },
  quickLink: {
    marginTop: 12,
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
  },
})
