import * as Haptics from 'expo-haptics'
import React, { useCallback, useMemo, useState } from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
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
import { HomeLeafButton } from './HomeLeafButton'

type Props = {
  todayCheckin: DailyCheckin | undefined
  onFullCheckIn: () => void
  onStartMoodFlow: (flow: MoodFlow) => void
  onStartRecommendation: (route: keyof MainStackParamList, params?: object) => void
  compact?: boolean
}

export function StudioMoodCheckIn({
  todayCheckin,
  onFullCheckIn,
  onStartMoodFlow,
  onStartRecommendation,
  compact = false,
}: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const [showRightFade, setShowRightFade] = useState(false)
  const [contentWidth, setContentWidth] = useState(0)
  const [viewportWidth, setViewportWidth] = useState(0)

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
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.label}>MOOD</Text>
          <Text style={styles.title}>How are you feeling?</Text>
        </View>
      </View>

      <View style={styles.pillsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsScroll}
          onContentSizeChange={(w) => {
            setContentWidth(w)
            setShowRightFade(w > viewportWidth + 1)
          }}
          onLayout={(e) => {
            const viewport = e.nativeEvent.layout.width
            setViewportWidth(viewport)
            setShowRightFade(contentWidth > viewport + 1)
          }}
          onScroll={(e) => {
            const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent
            const hasOverflow = contentSize.width > layoutMeasurement.width + 1
            const canScrollRight = contentOffset.x < contentSize.width - layoutMeasurement.width - 2
            setShowRightFade(hasOverflow && canScrollRight)
          }}
          scrollEventThrottle={16}
        >
          {HOME_MOOD_PILLS.map((pill) => {
            const active = activeId === pill.id
            return (
              <Pressable
                key={pill.id}
                onPress={() => onPick(pill.id)}
                style={({ pressed }) => [
                  styles.pill,
                  active && styles.pillActive,
                  pressed && { transform: [{ scale: 0.96 }] },
                ]}
                accessibilityRole="button"
                accessibilityLabel={pill.label}
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.pillText, active && styles.pillTextActive]}>{pill.label}</Text>
              </Pressable>
            )
          })}
        </ScrollView>
        {showRightFade ? (
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(255,251,246,0)', '#FFFBF6']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.rightFade}
          />
        ) : null}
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
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 28,
  },
  wrapCompact: {
    marginTop: 16,
  },
  titleRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: '#2E5E4E',
    marginBottom: 4,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 20,
    color: HomeStudioTheme.ink,
    letterSpacing: -0.3,
    lineHeight: 26,
  },
  pillsWrap: {
    position: 'relative',
  },
  pillsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingRight: 24,
    paddingLeft: 20,
  },
  pill: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.muted,
    borderWidth: 1,
    borderColor: '#E0E5E1',
  },
  pillActive: {
    backgroundColor: HomeStudioTheme.leaf,
    borderColor: HomeStudioTheme.leaf,
  },
  pillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
  },
  pillTextActive: {
    color: HomeStudioTheme.cream,
  },
  rightFade: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 24,
  },
  recCard: {
    marginTop: 14,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#EAECE7',
    backgroundColor: '#FFFFFF',
    padding: 16,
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
  recEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 2,
    color: HomeStudioTheme.leaf,
    marginBottom: 6,
  },
  recTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 20,
    color: HomeStudioTheme.ink,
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
