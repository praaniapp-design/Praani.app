import { LinearGradient } from 'expo-linear-gradient'
import * as Haptics from 'expo-haptics'
import React, { useEffect, useMemo, useState } from 'react'
import {
  AccessibilityInfo,
  Image,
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
import { getGuidedVideoById } from '../../../data/guidedVideos'
import {
  mondayBasedWeekdayIndex,
  resolveFeaturedPractice,
} from '../../../data/weeklyFeaturedPractice'
import type { DayPhase } from '../../../utils/homeTheme'
import { DAY_PHASE_LABEL } from '../../../utils/homeTheme'
import { Icon } from '../../ui/Icon'
import { HomeLeafButton } from './HomeLeafButton'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const

type Props = {
  dayPhase: DayPhase
  /** Starts the Daily Flow for the currently selected weekday. */
  onStart: (weekdayIndex: number) => void
  onCustomize?: () => void
  flowModeLabel?: 'Suggested' | 'Custom'
}

export function StudioMarketingHero({ dayPhase, onStart, onCustomize }: Props): React.ReactElement {
  const glow = useSharedValue(0.35)
  const featured = useMemo(() => resolveFeaturedPractice(new Date(), dayPhase), [dayPhase])
  const todayIdx = useMemo(() => mondayBasedWeekdayIndex(), [])
  const [selectedDay, setSelectedDay] = useState(todayIdx)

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
    })
    return () => {
      cancelled = true
    }
  }, [glow])

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glow.value,
  }))

  const handleStart = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    onStart(selectedDay)
  }

  const phaseLabel = DAY_PHASE_LABEL[dayPhase]

  return (
    <View style={styles.wrap}>
      <View style={styles.cardContainer}>
        <Image source={featured.image} style={styles.image} resizeMode="cover" />
        <LinearGradient
          colors={['rgba(11, 20, 18, 0.08)', 'rgba(11, 20, 18, 0.48)', 'rgba(11, 20, 18, 0.92)']}
          locations={[0, 0.42, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.content}>
          <View style={styles.topRow}>
            <View style={styles.tagPill}>
              <Text style={styles.tagText}>DAILY FLOW</Text>
            </View>
            <View style={styles.phasePill}>
              <Icon
                name={
                  dayPhase === 'morning' || dayPhase === 'afternoon'
                    ? 'sunny-outline'
                    : 'moon-outline'
                }
                size={12}
                color="#FFFFFF"
              />
              <Text style={styles.phaseText}>{phaseLabel}</Text>
            </View>
          </View>

          <View style={styles.bottomSection}>
            <Text style={styles.title}>{flow.title}</Text>
            {workoutLine ? (
              <Text style={styles.workoutLine} numberOfLines={1}>
                {workoutLine}
              </Text>
            ) : null}
            <View style={styles.subRow}>
              {flow.subtitle
                .split(/\s*[·•]\s*/)
                .filter(Boolean)
                .map((part, i, parts) => (
                  <React.Fragment key={`${part}-${i}`}>
                    {i > 0 ? <Text style={styles.subDot}>•</Text> : null}
                    <Text style={[styles.subtitle, i === parts.length - 1 && styles.subtitleLast]}>
                      {part}
                    </Text>
                  </React.Fragment>
                ))}
            </View>

            <View style={styles.ctaRow}>
              <Animated.View style={[styles.ctaGlow, glowStyle]}>
                <HomeLeafButton
                  label={HomeStudioTheme.copy.ctaLabel}
                  onPress={handleStart}
                  accessibilityLabel={`Start daily flow, ${flow.title}`}
                />
              </Animated.View>

              {onCustomize ? (
                <TouchableOpacity
                  onPress={onCustomize}
                  style={styles.customizeBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Customize daily flow"
                >
                  <Icon name="create-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.customizeBtnText}>Customize</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </View>
      </View>

      <Text style={styles.catalogueLabel}>Week catalogue</Text>
      <View style={styles.weekStrip} accessibilityRole="summary">
        {DAY_LETTERS.map((letter, idx) => {
          const dayFlow = getDailyFlowForWeekday(idx)
          const selected = idx === selectedDay
          const today = idx === todayIdx
          return (
            <Pressable
              key={`${letter}-${idx}`}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  void Haptics.selectionAsync()
                }
                setSelectedDay(idx)
              }}
              style={[styles.weekDay, selected && styles.weekDaySelected]}
              accessibilityRole="button"
              accessibilityLabel={`${dayFlow.title}${today ? ', today' : ''}`}
              accessibilityState={{ selected }}
            >
              <View style={[styles.weekDot, (selected || today) && styles.weekDotOn]}>
                {today ? <View style={styles.weekDotCore} /> : null}
              </View>
              <Text style={[styles.weekLetter, selected && styles.weekLetterOn]}>{letter}</Text>
              <Text style={[styles.weekTitle, selected && styles.weekTitleOn]} numberOfLines={1}>
                {dayFlow.title.split(' ')[0]}
              </Text>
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
    marginTop: 20,
    marginBottom: 8,
  },
  cardContainer: {
    height: HomeStudioTheme.heroHeight,
    borderRadius: HomeStudioTheme.cardRadius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    backgroundColor: HomeStudioTheme.forestDeep,
    ...Platform.select({
      ios: {
        shadowColor: HomeStudioTheme.forest,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.28,
        shadowRadius: 20,
      },
      android: { elevation: 6 },
      web: { boxShadow: '0 12px 40px rgba(30, 107, 87, 0.22)' },
      default: {},
    }),
  },
  image: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  content: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 16,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagPill: {
    backgroundColor: 'rgba(251, 246, 236, 0.14)',
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  tagText: {
    fontFamily: HomeFonts.bold,
    fontSize: 9,
    letterSpacing: 1.4,
    color: HomeStudioTheme.accent,
  },
  phasePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.38)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  phaseText: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  bottomSection: {
    marginTop: 'auto',
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  workoutLine: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
    marginTop: 4,
  },
  subRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.88)',
  },
  subtitleLast: {
    color: HomeStudioTheme.leaf,
  },
  subDot: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: HomeStudioTheme.leaf,
    marginHorizontal: 5,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  ctaGlow: {
    alignSelf: 'flex-start',
    borderRadius: HomeStudioTheme.pillRadius,
    ...Platform.select({
      ios: {
        shadowColor: HomeStudioTheme.leaf,
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: 14,
      },
      default: {},
    }),
  },
  customizeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: HomeStudioTheme.pillRadius,
    backgroundColor: 'rgba(11, 20, 18, 0.48)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  customizeBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  catalogueLabel: {
    marginTop: 14,
    marginBottom: 8,
    paddingHorizontal: 4,
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: HomeStudioTheme.leaf,
    textTransform: 'uppercase',
  },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  weekDay: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  weekDaySelected: {
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    borderColor: HomeStudioTheme.leaf,
  },
  weekDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDotOn: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: HomeStudioTheme.leaf,
  },
  weekDotCore: {
    width: 0,
    height: 0,
  },
  weekLetter: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.textMuted,
  },
  weekLetterOn: {
    color: HomeStudioTheme.leaf,
  },
  weekTitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 9,
    color: HomeStudioTheme.textMuted,
  },
  weekTitleOn: {
    color: HomeStudioTheme.leaf,
  },
  backToday: {
    marginTop: 10,
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
    textAlign: 'center',
  },
})
