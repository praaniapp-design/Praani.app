import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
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
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { getDailyFlowForWeekday, getTodayDailyFlow } from '../../../data/dailyFlowWeek'
import type { DailyRoutineStep } from '../../../data/resetProtocols'
import {
  mondayBasedWeekdayIndex,
  resolveFeaturedPractice,
} from '../../../data/weeklyFeaturedPractice'
import { useAppSelector } from '../../../hooks/useAppSelector'
import { estimateFlowTotal } from '../../../utils/dailyFlowTotals'
import type { DayPhase } from '../../../utils/homeTheme'
import { DAY_PHASE_TINT } from '../../../utils/homeTheme'
import { Icon } from '../../ui/Icon'
import type { IconName } from '../../ui/Icon'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const

type Props = {
  dayPhase: DayPhase
  /** Starts the Daily Flow for the currently selected weekday. */
  onStart: (weekdayIndex: number) => void
  onCustomize?: () => void
  compact?: boolean
}

function stepChip(step: DailyRoutineStep): { label: string; icon: IconName } {
  if (step.modality === 'breathe') {
    const mins = Math.max(1, Math.round(step.durationSec / 60))
    return { label: step.label ?? `Breathe ${mins} min`, icon: 'ellipse-outline' }
  }
  if (step.modality === 'guided_video') {
    const mins = step.durationMin
    const base = step.label ?? 'Video'
    return {
      label: mins ? `${base} ${mins} min` : base,
      icon: 'videocam-outline',
    }
  }
  if (step.modality === 'walk') {
    return {
      label: step.label ?? `Walk ${step.targetMinutes} min`,
      icon: 'walk-outline',
    }
  }
  if (step.modality === 'yoga') {
    return { label: step.label ?? 'Yoga', icon: 'body-outline' }
  }
  return { label: step.label ?? 'Meditate', icon: 'play-circle-outline' }
}

/**
 * Today Anchor — full-bleed app block (not a marketing card).
 * Live step chips from daily flow; week strip always visible.
 */
export function StudioTodayBlock({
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

  const dailyFlowMode = useAppSelector((s) => s.dailyRoutine.dailyFlowMode)
  const customSteps = useAppSelector((s) => s.dailyRoutine.customDailyFlowSteps)
  const pathName = useAppSelector((s) => s.dailyRoutine.dailyFlowPathName)

  const weekFlow = useMemo(() => getDailyFlowForWeekday(selectedDay), [selectedDay])
  const isToday = selectedDay === todayIdx
  const showCustom = dailyFlowMode === 'custom' && isToday && customSteps.length > 0

  const displayTitle = showCustom ? pathName || 'My daily flow' : weekFlow.title
  const softTotal = useMemo(
    () => (showCustom ? estimateFlowTotal(customSteps) : null),
    [showCustom, customSteps]
  )
  const displaySubtitle = showCustom
    ? softTotal?.label
      ? `Your path · ${customSteps.length} sessions · ${softTotal.label}`
      : `Your path · ${customSteps.length} sessions`
    : weekFlow.subtitle

  const chips = useMemo(
    () => (showCustom ? customSteps : weekFlow.steps).map(stepChip),
    [showCustom, customSteps, weekFlow.steps]
  )
  const phaseTint = DAY_PHASE_TINT[dayPhase]

  useEffect(() => {
    let cancelled = false
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || reduce) {
        return
      }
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
      <View style={styles.block}>
        <LinearGradient
          colors={[phaseTint, HomeStudioTheme.cream]}
          locations={[0, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={[styles.imageFrame, compact && styles.imageFrameCompact]}>
          <Animated.Image
            source={featured.image}
            style={[styles.image, heroImageStyle]}
            resizeMode="cover"
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.eyebrow}>{HomeStudioTheme.copy.dailyFlowEyebrow}</Text>
          <Text style={styles.title}>{displayTitle}</Text>
          <Text style={styles.subtitle}>{displaySubtitle}</Text>
          {isToday && !showCustom ? (
            <Text style={styles.helperLine} accessibilityRole="text">
              {HomeStudioTheme.copy.dailyFlowHelper}
            </Text>
          ) : null}

          <View style={styles.chipRow} accessibilityRole="summary">
            {chips.map((chip, i) => (
              <View key={`${chip.label}-${i}`} style={styles.chip}>
                <Icon name={chip.icon} size={13} color={HomeStudioTheme.leaf} />
                <Text style={styles.chipText} numberOfLines={1}>
                  {chip.label}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.buttonRow}>
            <Animated.View style={[styles.ctaGlow, glowStyle]}>
              <TouchableOpacity
                onPress={handleStart}
                style={styles.primaryBtn}
                accessibilityRole="button"
                accessibilityLabel={`Start daily flow, ${displayTitle}`}
              >
                <Text style={styles.primaryBtnText}>{HomeStudioTheme.copy.ctaLabel}</Text>
              </TouchableOpacity>
            </Animated.View>

            {onCustomize ? (
              <TouchableOpacity
                onPress={onCustomize}
                style={styles.customizeBtn}
                accessibilityRole="button"
                accessibilityLabel="Customize daily flow"
                hitSlop={6}
              >
                <Text style={styles.customizeText}>Customize</Text>
                <Icon name="chevron-forward" size={16} color={HomeStudioTheme.leaf} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>

      <View style={styles.weekStrip} accessibilityRole="summary">
        {DAY_LETTERS.map((letter, idx) => {
          const dayFlow = getDailyFlowForWeekday(idx)
          const isSelected = idx === selectedDay
          const isTodayDay = idx === todayIdx
          return (
            <Pressable
              key={`${letter}-${idx}`}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  void Haptics.selectionAsync()
                }
                setSelectedDay(idx)
              }}
              style={styles.weekTouch}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`${dayFlow.title}${isTodayDay ? ', today' : ''}`}
              accessibilityState={{ selected: isSelected }}
            >
              <View
                style={[
                  styles.weekDay,
                  isTodayDay && styles.weekDayToday,
                  isSelected && !isTodayDay && styles.weekDaySelected,
                ]}
              >
                <Text
                  style={[
                    styles.weekDayLetter,
                    isSelected && !isTodayDay && styles.weekDayLetterOn,
                  ]}
                >
                  {letter}
                </Text>
              </View>
              {isTodayDay ? <View style={styles.weekTodayDot} /> : null}
            </Pressable>
          )
        })}
      </View>

      {!isToday ? (
        <TouchableOpacity onPress={() => setSelectedDay(todayIdx)} hitSlop={8}>
          <Text style={styles.backToday}>Back to today · {getTodayDailyFlow().title}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 4,
    marginBottom: 0,
  },
  wrapCompact: {
    marginTop: 0,
  },
  block: {
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: HomeStudioTheme.cream,
  },
  imageFrame: {
    overflow: 'hidden',
    aspectRatio: 2 / 1,
    backgroundColor: HomeStudioTheme.muted,
    maxHeight: 160,
  },
  imageFrameCompact: {
    aspectRatio: 2.2 / 1,
    maxHeight: 120,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
  },
  eyebrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: HomeStudioTheme.forest,
    marginBottom: 6,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 26,
    color: HomeStudioTheme.ink,
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 20,
    marginTop: 4,
  },
  helperLine: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: HomeStudioTheme.forest,
    marginTop: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.forest,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 14,
  },
  ctaGlow: {
    flex: 1,
    borderRadius: 14,
  },
  primaryBtn: {
    height: 44,
    backgroundColor: HomeStudioTheme.forest,
    borderRadius: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.92,
  },
  primaryBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  customizeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  customizeText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
  },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    marginHorizontal: -10,
    columnGap: 0,
  },
  weekTouch: {
    flex: 1,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDay: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    backgroundColor: HomeStudioTheme.cream,
  },
  weekDayToday: {
    borderWidth: 2,
    borderColor: HomeStudioTheme.leaf,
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
    backgroundColor: HomeStudioTheme.leaf,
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
