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
import {
  WEEKLY_DAILY_FLOW,
  getDailyFlowForWeekday,
  getTodayDailyFlow,
} from '../../../data/dailyFlowWeek'
import {
  mondayBasedWeekdayIndex,
  resolveFeaturedPractice,
} from '../../../data/weeklyFeaturedPractice'
import type { DayPhase } from '../../../utils/homeTheme'
import { DAY_PHASE_LABEL } from '../../../utils/homeTheme'
import { Icon } from '../../ui/Icon'

const FLOW_STEPS: { key: string; icon: string; label: string }[] = [
  { key: 'breathe', icon: 'water-outline', label: 'Breathe' },
  { key: 'yoga', icon: 'body-outline', label: 'Yoga' },
  { key: 'walk', icon: 'walk-outline', label: 'Walk' },
  { key: 'meditate', icon: 'moon-outline', label: 'Meditate' },
]

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const

type Props = {
  dayPhase: DayPhase
  /** Starts the Daily Flow for the currently selected weekday. */
  onStart: (weekdayIndex: number) => void
  onCustomize?: () => void
  flowModeLabel?: 'Suggested' | 'Custom'
}

export function StudioMarketingHero({
  dayPhase,
  onStart,
  onCustomize,
  flowModeLabel = 'Suggested',
}: Props): React.ReactElement {
  const glow = useSharedValue(0.35)
  const featured = useMemo(() => resolveFeaturedPractice(new Date(), dayPhase), [dayPhase])
  const todayIdx = useMemo(() => mondayBasedWeekdayIndex(), [])
  const [selectedDay, setSelectedDay] = useState(todayIdx)

  const flow = useMemo(() => getDailyFlowForWeekday(selectedDay), [selectedDay])
  const isToday = selectedDay === todayIdx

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
  const tagline =
    flowModeLabel === 'Custom'
      ? 'Your custom routine'
      : isToday
        ? "Today's full practice"
        : WEEKLY_DAILY_FLOW[selectedDay]?.title.replace(/^(\w+)\s/, '') || 'Week day flow'

  return (
    <View style={styles.wrap}>
      <View style={styles.cardContainer}>
        <Image source={featured.image} style={styles.image} resizeMode="cover" />
        <LinearGradient
          colors={['rgba(10, 11, 20, 0.08)', 'rgba(10, 11, 20, 0.55)', 'rgba(10, 11, 20, 0.94)']}
          locations={[0, 0.42, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.content}>
          <View style={styles.topRow}>
            <View style={styles.tagPill}>
              <Text style={styles.tagText}>DAILY FLOW</Text>
            </View>
            <View style={styles.phasePill}>
              <Text style={styles.phaseText}>{phaseLabel}</Text>
            </View>
          </View>

          <View style={styles.bottomSection}>
            <Text style={styles.tagline}>{tagline}</Text>
            <Text style={styles.title}>{flow.title}</Text>
            <Text style={styles.subtitle}>{flow.subtitle}</Text>

            <View style={styles.stepPreview}>
              {FLOW_STEPS.map((s, i) => (
                <React.Fragment key={s.key}>
                  {i > 0 ? <View style={styles.stepDot} /> : null}
                  <View style={styles.stepChip}>
                    <Icon name={s.icon} size={12} color={HomeStudioTheme.accent} />
                    <Text style={styles.stepChipText}>{s.label}</Text>
                  </View>
                </React.Fragment>
              ))}
            </View>

            <View style={styles.ctaRow}>
              <Animated.View style={[styles.ctaGlow, glowStyle]}>
                <TouchableOpacity
                  style={styles.playBtn}
                  onPress={handleStart}
                  activeOpacity={0.92}
                  accessibilityRole="button"
                  accessibilityLabel={`Start daily flow, ${flow.title}`}
                >
                  <Icon name="play" size={16} color="#0A0B14" />
                  <Text style={styles.playBtnText}>{HomeStudioTheme.copy.ctaLabel}</Text>
                </TouchableOpacity>
              </Animated.View>

              {onCustomize ? (
                <TouchableOpacity
                  onPress={onCustomize}
                  style={styles.customizeBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Customize daily flow"
                >
                  <Icon name="create-outline" size={16} color={HomeStudioTheme.accent} />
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
    backgroundColor: '#121826',
    ...Platform.select({
      ios: {
        shadowColor: HomeStudioTheme.accent,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
      },
      android: { elevation: 6 },
      web: { boxShadow: '0 12px 40px rgba(92, 225, 230, 0.15)' },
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
    backgroundColor: 'rgba(92, 225, 230, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(92, 225, 230, 0.35)',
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
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  phaseText: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  bottomSection: {
    marginTop: 'auto',
  },
  tagline: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.accent,
    letterSpacing: 0.2,
    marginBottom: 4,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: HomeStudioTheme.textPrimary,
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 4,
    marginBottom: 10,
  },
  stepPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 12,
  },
  stepChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  stepChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 10,
    color: 'rgba(255,255,255,0.85)',
  },
  stepDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255,255,255,0.35)',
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
        shadowColor: HomeStudioTheme.accent,
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: 14,
      },
      default: {},
    }),
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: HomeStudioTheme.accent,
    borderRadius: HomeStudioTheme.pillRadius,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  playBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#0A0B14',
    letterSpacing: 0.2,
  },
  customizeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: HomeStudioTheme.pillRadius,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(92, 225, 230, 0.35)',
  },
  customizeBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HomeStudioTheme.accent,
  },
  catalogueLabel: {
    marginTop: 14,
    marginBottom: 8,
    paddingHorizontal: 4,
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1,
    color: HomeStudioTheme.textMuted,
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
  },
  weekDaySelected: {
    backgroundColor: 'rgba(92, 225, 230, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(92, 225, 230, 0.35)',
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
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(92,225,230,0.25)',
    borderWidth: 1,
    borderColor: HomeStudioTheme.accent,
  },
  weekDotCore: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: HomeStudioTheme.accent,
  },
  weekLetter: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.textMuted,
  },
  weekLetterOn: {
    color: HomeStudioTheme.accent,
  },
  weekTitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 9,
    color: HomeStudioTheme.textMuted,
  },
  weekTitleOn: {
    color: HomeStudioTheme.textSecondary,
  },
  backToday: {
    marginTop: 10,
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.accent,
    textAlign: 'center',
  },
})
