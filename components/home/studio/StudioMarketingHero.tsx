import * as Haptics from 'expo-haptics'
import React, { useEffect, useMemo, useState } from 'react'
import {
  AccessibilityInfo,
  Platform,
  Pressable,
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
import { HomeFonts, DisplayFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { getDailyFlowForWeekday, getTodayDailyFlow } from '../../../data/dailyFlowWeek'
import { getGuidedVideoById } from '../../../data/guidedVideos'
import {
  mondayBasedWeekdayIndex,
  resolveFeaturedPractice,
} from '../../../data/weeklyFeaturedPractice'
import type { DayPhase } from '../../../utils/homeTheme'
import { Icon } from '../../ui/Icon'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const

type Props = {
  dayPhase: DayPhase
  /** Starts the Daily Flow for the currently selected weekday. */
  onStart: (weekdayIndex: number) => void
  onCustomize?: () => void
  flowModeLabel?: 'Suggested' | 'Custom'
  compact?: boolean
}

export function StudioMarketingHero({
  dayPhase,
  onStart,
  onCustomize,
  compact = false,
}: Props): React.ReactElement {
  const glow = useSharedValue(0.35)
  const heroScale = useSharedValue(1)
  const featured = useMemo(() => resolveFeaturedPractice(new Date(), dayPhase), [dayPhase])
  const todayIdx = useMemo(() => mondayBasedWeekdayIndex(), [])
  const [selectedDay, setSelectedDay] = useState(todayIdx)
  const [weekPlanOpen, setWeekPlanOpen] = useState(false)

  const flow = useMemo(() => getDailyFlowForWeekday(selectedDay), [selectedDay])
  const isToday = selectedDay === todayIdx
  const workoutStep = flow.steps.find((step) => step.modality === 'guided_video')
  const workoutVideo = workoutStep ? getGuidedVideoById(workoutStep.videoId) : undefined
  const workoutLine =
    workoutVideo?.title ??
    (workoutStep?.modality === 'guided_video' ? workoutStep.label : undefined)

  useEffect(() => {
    let cancelled = false
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || reduce) return
      glow.value = withRepeat(
        withSequence(
          withTiming(0.85, { duration: HomeStudioTheme.motion.ctaGlowMs }),
          withTiming(0.35, { duration: HomeStudioTheme.motion.ctaGlowMs })
        ),
        -1,
        true
      )
      heroScale.value = withRepeat(
        withSequence(withTiming(1.05, { duration: 6000 }), withTiming(1, { duration: 6000 })),
        -1,
        true
      )
    })
    return () => {
      cancelled = true
    }
  }, [glow, heroScale])

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glow.value,
  }))

  const heroImageStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heroScale.value }],
  }))

  const handleStart = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    onStart(selectedDay)
  }

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <View style={styles.cardContainer}>
        <View style={[styles.imageFrame, compact && styles.imageFrameCompact]}>
          <Animated.Image
            source={featured.image}
            style={[styles.image, heroImageStyle]}
            resizeMode="cover"
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{flow.title}</Text>
          <Text style={styles.flowExplainer}>
            Your guided routine for today — movement, breath, and calm in one flow.
          </Text>

          {workoutLine ? (
            <Text style={styles.workoutLine} numberOfLines={1}>
              {workoutLine}
            </Text>
          ) : null}

          <View style={styles.pillRow} accessibilityRole="summary">
            {[
              { label: 'Calm mind', icon: 'leaf-outline' as const },
              { label: 'Build strength', icon: 'pulse-outline' as const },
              { label: 'Move freely', icon: 'walk-outline' as const },
            ].map((item) => (
              <View key={item.label} style={styles.stepPill}>
                <Icon name={item.icon} size={14} color="#2E5E4E" />
                <Text style={styles.stepPillText}>{item.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.buttonRow}>
            <Animated.View style={[styles.ctaGlow, glowStyle]}>
              <TouchableOpacity
                onPress={handleStart}
                style={styles.primaryBtn}
                accessibilityRole="button"
                accessibilityLabel={`Start daily flow, ${flow.title}`}
              >
                <Text style={styles.primaryBtnText}>{HomeStudioTheme.copy.ctaLabel}</Text>
              </TouchableOpacity>
            </Animated.View>

            {onCustomize ? (
              <TouchableOpacity
                onPress={onCustomize}
                style={styles.outlineBtn}
                accessibilityRole="button"
                accessibilityLabel="Customize daily flow"
              >
                <Text style={styles.outlineBtnText}>Customize</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={() => setWeekPlanOpen((open) => !open)}
        style={styles.weekPlanToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: weekPlanOpen }}
        accessibilityLabel={weekPlanOpen ? 'Hide week plan' : 'See week plan'}
      >
        <Text style={styles.weekPlanToggleText}>
          {weekPlanOpen ? 'Hide week plan' : 'See week plan'}
        </Text>
        <Icon
          name={weekPlanOpen ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={HomeStudioTheme.leaf}
        />
      </TouchableOpacity>

      {weekPlanOpen ? (
        <>
          <Text style={[styles.catalogueLabel, compact && styles.catalogueLabelCompact]}>
            THIS WEEK
          </Text>
          <View style={styles.weekStrip} accessibilityRole="summary">
            {DAY_LETTERS.map((letter, idx) => {
              const dayFlow = getDailyFlowForWeekday(idx)
              const isSelected = idx === selectedDay
              const isToday = idx === todayIdx
              return (
                <Pressable
                  key={`${letter}-${idx}`}
                  onPress={() => {
                    if (Platform.OS !== 'web') {
                      void Haptics.selectionAsync()
                    }
                    setSelectedDay(idx)
                  }}
                  style={[styles.weekTouch]}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`${dayFlow.title}${idx === todayIdx ? ', today' : ''}`}
                  accessibilityState={{ selected: idx === selectedDay }}
                >
                  <View
                    style={[
                      styles.weekDay,
                      isToday && styles.weekDayToday,
                      isSelected && !isToday && styles.weekDaySelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.weekDayLetter,
                        isSelected && !isToday && styles.weekDayLetterOn,
                      ]}
                    >
                      {letter}
                    </Text>
                  </View>
                  {isToday ? <View style={styles.weekTodayDot} /> : null}
                </Pressable>
              )
            })}
          </View>
          {!isToday ? (
            <TouchableOpacity onPress={() => setSelectedDay(todayIdx)} hitSlop={8}>
              <Text style={styles.backToday}>Back to today · {getTodayDailyFlow().title}</Text>
            </TouchableOpacity>
          ) : null}
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 16,
    marginBottom: 0,
  },
  wrapCompact: {
    marginTop: 8,
  },
  cardContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EAECE7',
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#1A2B25',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.1,
        shadowRadius: 32,
      },
      android: { elevation: 6 },
      web: { boxShadow: '0 12px 32px rgba(26,43,37,0.10)' },
      default: {},
    }),
  },
  imageFrame: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    aspectRatio: 16 / 10,
    backgroundColor: '#F5F5F5',
  },
  imageFrameCompact: {
    aspectRatio: 4 / 3,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 24,
    color: '#1A2B25',
    letterSpacing: -0.4,
    lineHeight: 30,
  },
  flowExplainer: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 18,
    marginTop: 6,
  },
  workoutLine: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
    marginTop: 4,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  stepPill: {
    backgroundColor: HomeStudioTheme.muted,
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    borderWidth: 1,
    borderColor: '#E0E5E1',
  },
  stepPillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.textSecondary,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  primaryBtn: {
    flex: 1,
    height: 48,
    backgroundColor: '#2E5E4E',
    borderRadius: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  outlineBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#2E5E4E',
    backgroundColor: '#FFFFFF',
  },
  outlineBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: '#2E5E4E',
  },
  ctaGlow: {
    flex: 1,
    borderRadius: 14,
  },
  weekPlanToggle: {
    marginTop: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  weekPlanToggleText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HomeStudioTheme.leaf,
  },
  catalogueLabel: {
    marginTop: 16,
    marginBottom: 12,
    paddingHorizontal: 20,
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: 'rgba(46, 94, 78, 0.6)',
    textTransform: 'uppercase',
  },
  catalogueLabelCompact: {
    marginTop: 12,
  },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    columnGap: 8,
    marginBottom: 12,
  },
  weekTouch: {
    width: 44,
    alignItems: 'center',
  },
  weekDay: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(26, 43, 37, 0.18)',
    backgroundColor: '#FFFFFF',
  },
  weekDayToday: {
    borderWidth: 2,
    borderColor: '#2E5E4E',
  },
  weekDaySelected: {
    backgroundColor: HomeStudioTheme.leaf,
    borderColor: HomeStudioTheme.leaf,
  },
  weekDayLetter: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
  },
  weekDayLetterOn: {
    color: HomeStudioTheme.cream,
  },
  weekTodayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2E5E4E',
    marginTop: 4,
  },
  backToday: {
    marginTop: 10,
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
    textAlign: 'center',
  },
})
