import { StackNavigationProp } from '@react-navigation/stack'
import * as Haptics from 'expo-haptics'
import React, { useEffect, useMemo } from 'react'
import {
  AccessibilityInfo,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeConceptBackHeader } from '../../components/home/concepts/HomeConceptBackHeader'
import { HomeConceptModalityTile } from '../../components/home/concepts/HomeConceptModalityTile'
import { HomeConceptQuickStrip } from '../../components/home/concepts/HomeConceptQuickStrip'
import { HomeReadinessRing } from '../../components/home/concepts/HomeReadinessRing'
import { HOME_MODALITIES } from '../../components/home/concepts/homeConceptData'
import { HomeRotatingHero } from '../../components/home/HomeRotatingHero'
import { HomeStreakArc } from '../../components/home/HomeStreakArc'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useEntitlements } from '../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../hooks/useHomeConceptState'
import type { HomeParamList } from '../../types'
import { getInitialHeroSlideIndex, HOME_HERO_SLIDES } from '../../utils/homeHeroFeature'
import { DAY_PHASE_LABEL } from '../../utils/homeTheme'

const SHEET_OVERLAP = 28
const HERO_HEIGHT_RATIO = 0.54

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen' | 'HomeConceptFitness'>
  isMainTab?: boolean
}

/** Readiness home — photo hero + overlapping studio sheet */
export function HomeReadiness({ navigation, isMainTab = false }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const { height: windowHeight } = useWindowDimensions()
  const heroHeight = Math.round(windowHeight * HERO_HEIGHT_RATIO)
  const { isPro, displayName } = useEntitlements()
  const { openModality, openDailyResetPicker, goBack, navigateMain } = useHomeConceptNav()
  const {
    dayPhase,
    prescription,
    resetStackSummary,
    ringProgress,
    minutesToday,
    goalMinutes,
    completedSessions,
    currentStreak,
  } = useHomeConceptState()

  const heroInitialIndex = useMemo(() => getInitialHeroSlideIndex(), [])
  const greetingLabel = DAY_PHASE_LABEL[dayPhase]

  const sheetY = useSharedValue(32)
  const sheetOpacity = useSharedValue(0)

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      const reduceMotion = await AccessibilityInfo.isReduceMotionEnabled()
      if (cancelled) return
      if (reduceMotion) {
        sheetY.value = 0
        sheetOpacity.value = 1
      } else {
        sheetY.value = withTiming(0, { duration: 420 })
        sheetOpacity.value = withTiming(1, { duration: 380 })
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [sheetY, sheetOpacity])

  const sheetAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetY.value }],
    opacity: sheetOpacity.value,
  }))

  const onStart = () => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    openDailyResetPicker()
  }

  const headerTop = insets.top + (isMainTab ? 8 : 52)
  const bottomPad = Math.max(insets.bottom, 12) + 8

  return (
    <View style={styles.root}>
      {!isMainTab ? (
        <View style={[styles.previewHeader, { paddingTop: insets.top }]}>
          <HomeConceptBackHeader onBack={goBack} dark label="Back to compare" />
        </View>
      ) : null}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.heroZone, { height: heroHeight }]}>
          <HomeRotatingHero
            slides={HOME_HERO_SLIDES}
            initialIndex={heroInitialIndex}
            height={heroHeight}
            greetingLabel={greetingLabel}
            displayName={displayName}
            isPro={isPro}
            dayPhase={dayPhase}
            headerTop={headerTop}
            onOpenSlide={(feature) => navigateMain(feature.route)}
          />
          <View style={[styles.streakOnHero, { top: headerTop }]}>
            <HomeStreakArc completedSessions={completedSessions} currentStreak={currentStreak} />
          </View>
        </View>

        <Animated.View style={[styles.sheet, sheetAnim]}>
          <View style={styles.sheetInner}>
            {Platform.OS !== 'web' ? <View style={styles.sheetHandle} /> : null}

            <Text style={styles.sectionLabel}>YOUR STUDIO</Text>
            <View style={styles.tileRow}>
              {HOME_MODALITIES.map((mod, i) => (
                <View key={mod.id} style={styles.tileCol}>
                  <HomeConceptModalityTile
                    modality={mod}
                    variant="tile"
                    delay={i * 60}
                    onPress={() => openModality(mod.id)}
                  />
                </View>
              ))}
            </View>

            <View style={styles.heroCard}>
              <HomeReadinessRing
                progress={ringProgress}
                minutesToday={minutesToday}
                goalMinutes={goalMinutes}
              />
              <View style={styles.heroText}>
                <Text style={styles.heroTitle}>Ready for a reset?</Text>
                <Text style={styles.heroSub}>{resetStackSummary.title}</Text>
                <Text style={styles.heroSteps}>{resetStackSummary.stepsLine}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.startBtn} onPress={onStart} activeOpacity={0.9}>
              <Text style={styles.startBtnText}>Start</Text>
            </TouchableOpacity>

            <Text style={[styles.sectionLabel, styles.sectionLabelSpaced]}>START NOW</Text>
            <HomeConceptQuickStrip phase={dayPhase} />
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppTheme.hub.appBackground,
  },
  previewHeader: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 10,
  },
  scroll: {
    flex: 1,
  },
  heroZone: {
    width: '100%',
    position: 'relative',
  },
  streakOnHero: {
    position: 'absolute',
    right: 20,
    zIndex: 2,
  },
  sheet: {
    marginTop: -SHEET_OVERLAP,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: AppTheme.hub.appBackground,
    ...Platform.select({
      ios: {
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
      },
      android: { elevation: 16 },
      web: { boxShadow: '0 -12px 40px rgba(15, 23, 42, 0.12)' },
      default: {},
    }),
  },
  sheetInner: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: AppTheme.hub.appBackground,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(21, 34, 56, 0.12)',
    marginBottom: 16,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    backgroundColor: AppTheme.hub.surface,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    marginTop: 20,
    marginBottom: 16,
    ...AppTheme.shadows.card,
  },
  heroText: { flex: 1 },
  heroTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    color: AppTheme.hub.text,
    marginBottom: 6,
  },
  heroSub: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.text,
    lineHeight: 20,
    marginBottom: 4,
  },
  heroSteps: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    lineHeight: 18,
  },
  startBtn: {
    backgroundColor: AppTheme.hub.text,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 28,
    ...Platform.select({
      web: { boxShadow: '0 6px 20px rgba(28, 25, 23, 0.18)' },
      default: {},
    }),
  },
  startBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: '#FFFFFF',
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: AppTheme.hub.textMuted,
    marginBottom: 12,
  },
  sectionLabelSpaced: { marginTop: 4 },
  tileRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  tileCol: { flex: 1 },
})
