import { StackNavigationProp } from '@react-navigation/stack'
import * as React from 'react'
import { useEffect, useMemo } from 'react'
import {
  AccessibilityInfo,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeEditorialCard } from '../../components/home/HomeEditorialCard'
import { HomeHeroTile } from '../../components/home/HomeHeroTile'
import { HomeQuickStartStrip } from '../../components/home/HomeQuickStartStrip'
import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'
import { HOME_FEATURE_HERO, HOME_FEATURE_ROW } from '../../data/homeFeatures'
import { useEntitlements } from '../../hooks/useEntitlements'
import { DAY_PHASE_LABEL, getDayPhase } from '../../utils/homeTheme'
import { MainStackParamList } from '../../types'

const SHEET_OVERLAP = 28
const HERO_HEIGHT_RATIO = 0.56

interface Props {
  navigation: StackNavigationProp<MainStackParamList>
}

export default function Home({ navigation }: Props) {
  const { height: windowHeight } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const heroHeight = Math.round(windowHeight * HERO_HEIGHT_RATIO)
  const { isPro, displayName } = useEntitlements()

  const dayPhase = useMemo(() => getDayPhase(), [])
  const greetingLabel = DAY_PHASE_LABEL[dayPhase]

  const sheetY = useSharedValue(40)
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

  const headerTop = insets.top + 8
  const bottomPad = Math.max(insets.bottom, 12) + 8

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.heroZone, { height: heroHeight }]}>
          <HomeHeroTile
            feature={HOME_FEATURE_HERO}
            height={heroHeight}
            greetingLabel={greetingLabel}
            displayName={displayName}
            isPro={isPro}
            dayPhase={dayPhase}
            headerTop={headerTop}
            onPress={() => navigation.navigate(HOME_FEATURE_HERO.route)}
          />
        </View>

        <Animated.View style={[styles.sheet, sheetAnim]}>
          <View style={styles.sheetInner}>
            {Platform.OS !== 'web' ? <View style={styles.sheetHandle} /> : null}

            <Text style={styles.sectionLabel}>Start now</Text>
            <HomeQuickStartStrip phase={dayPhase} navigation={navigation} />

            <View style={styles.divider} />

            <Text style={[styles.sectionLabel, styles.sectionLabelExplore]}>Explore</Text>
            <View style={styles.row}>
              {HOME_FEATURE_ROW.map((feature, i) => (
                <HomeEditorialCard
                  key={feature.id}
                  feature={feature}
                  entranceDelay={i * 80}
                  onPress={() => navigation.navigate(feature.route)}
                />
              ))}
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: YogaTheme.appBackground,
  },
  scroll: {
    flex: 1,
    backgroundColor: YogaTheme.appBackground,
  },
  scrollContent: {
    flexGrow: 0,
  },
  heroZone: {
    width: '100%',
    position: 'relative',
  },
  sheet: {
    marginTop: -SHEET_OVERLAP,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: YogaTheme.appBackground,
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
    backgroundColor: YogaTheme.appBackground,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(21, 34, 56, 0.12)',
    marginBottom: 16,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: '#8A97A8',
    marginBottom: 12,
  },
  sectionLabelExplore: {
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(21, 34, 56, 0.08)',
    marginVertical: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'stretch',
  },
})
