import * as Haptics from 'expo-haptics'
import React, { useCallback, useMemo, useState } from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { HomeFonts, HomeSectionTitle } from '../../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import type { DailyCheckin } from '../../../redux/moodSlice'
import { logDailyCheckin } from '../../../redux/moodSlice'
import { checkinToMoodPill, HOME_MOOD_PILLS, moodPillToCheckin } from '../../../utils/homeMoodPills'
import type { HomeMoodPillId } from '../../../utils/homeMoodPills'

type Props = {
  todayCheckin: DailyCheckin | undefined
  onOpenMoodJourney: (pillId: HomeMoodPillId) => void
  onOpenFullCheckIn?: () => void
  compact?: boolean
}

/**
 * Home feeling pills — tap opens Mood Journey builder (modality + time + stack).
 * Craft only: soft Moment chips + Fraunces section title (logic unchanged).
 */
export function StudioMoodCheckIn({
  todayCheckin,
  onOpenMoodJourney,
  onOpenFullCheckIn,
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

  const onPick = useCallback(
    (id: HomeMoodPillId) => {
      if (Platform.OS !== 'web') {
        void Haptics.selectionAsync()
      }
      const base = moodPillToCheckin(id)
      dispatch(
        logDailyCheckin({
          ...base,
          prescribedFlowId: `mood-journey-${id}`,
        })
      )
      onOpenMoodJourney(id)
    },
    [dispatch, onOpenMoodJourney]
  )

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>How are you today?</Text>
        <View style={styles.titleMeta}>
          {onOpenFullCheckIn ? (
            <Pressable
              onPress={onOpenFullCheckIn}
              accessibilityRole="button"
              accessibilityLabel="Open detailed check-in"
              hitSlop={8}
            >
              <Text style={styles.fullCheckInLink}>Detailed check-in</Text>
            </Pressable>
          ) : null}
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
                  pressed && { opacity: 0.9, transform: [{ scale: 0.985 }] },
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
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 24,
  },
  wrapCompact: {
    marginTop: 16,
  },
  titleRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  titleMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  title: {
    ...HomeSectionTitle,
    color: HomeStudioTheme.ink,
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textMuted,
  },
  fullCheckInLink: {
    fontFamily: HomeFonts.medium,
    fontSize: 12.5,
    color: HomeStudioTheme.textSecondary,
    textDecorationLine: 'underline',
    textDecorationColor: PraaniTheme.line,
  },
  pillsWrap: {
    position: 'relative',
  },
  pillsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 28,
    paddingLeft: 0,
    paddingBottom: 2,
  },
  pill: {
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 999,
    justifyContent: 'center',
    backgroundColor: PraaniTheme.chip,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.line,
  },
  pillActive: {
    backgroundColor: HomeStudioTheme.leaf,
    borderColor: HomeStudioTheme.leaf,
    ...Platform.select({
      web: { boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.28), 0 8px 18px -12px rgba(26,43,37,0.35)' },
      ios: {
        shadowColor: '#1A2B25',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 10,
      },
      android: { elevation: 2 },
      default: {},
    }),
  },
  pillText: {
    fontFamily: HomeFonts.medium,
    fontSize: 12.5,
    letterSpacing: -0.1,
    color: HomeStudioTheme.ink,
  },
  pillTextActive: {
    fontFamily: HomeFonts.semiBold,
    color: HomeStudioTheme.cream,
  },
  rightFade: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 28,
  },
})
