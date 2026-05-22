import { CompositeNavigationProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { BlurView } from 'expo-blur'
import * as React from 'react'
import { useEffect } from 'react'
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeEditorialCard } from '../../components/home/HomeEditorialCard'
import { HomeHeroTile } from '../../components/home/HomeHeroTile'
import { HomeFonts } from '../../constants/HomeTypography'
import { HOME_FEATURE_HERO, HOME_FEATURE_ROW } from '../../data/homeFeatures'
import { useEntitlements } from '../../hooks/useEntitlements'
import { HomeParamList, MainStackParamList } from '../../types'

const SHEET_OVERLAP = 28
const HERO_HEIGHT_RATIO = 0.46

type HomeNavProp = CompositeNavigationProp<
  StackNavigationProp<HomeParamList, 'HomeScreen'>,
  StackNavigationProp<MainStackParamList>
>

interface Props {
  navigation: HomeNavProp
}

function HeaderContent({ isPro, greeting }: { isPro: boolean; greeting: string }) {
  return (
    <>
      <View style={styles.headerRow}>
        <Text style={styles.brand}>Hey Linda</Text>
        {isPro ? (
          <View style={styles.memberBadge}>
            <Text style={styles.memberBadgeText}>Member</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.greeting}>{greeting}</Text>
    </>
  )
}

export default function Home({ navigation }: Props) {
  const { height: windowHeight } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const heroHeight = Math.round(windowHeight * HERO_HEIGHT_RATIO)
  const { isPro, displayName } = useEntitlements()
  const greeting = displayName?.trim() ? `Hello, ${displayName.trim()}` : 'Your daily reset'

  const sheetY = useSharedValue(40)
  const sheetOpacity = useSharedValue(0)

  useEffect(() => {
    sheetY.value = withTiming(0, { duration: 420 })
    sheetOpacity.value = withTiming(1, { duration: 380 })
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
        bounces={false}
      >
        <View style={[styles.heroZone, { height: heroHeight }]}>
          <HomeHeroTile
            feature={HOME_FEATURE_HERO}
            height={heroHeight}
            onPress={() => navigation.navigate(HOME_FEATURE_HERO.route)}
          />

          <View style={[styles.floatingHeader, { top: headerTop }]} pointerEvents="box-none">
            {Platform.OS === 'web' ? (
              <View style={[styles.headerBlur, styles.headerBlurWeb]}>
                <HeaderContent isPro={isPro} greeting={greeting} />
              </View>
            ) : (
              <BlurView
                intensity={Platform.OS === 'android' ? 90 : 55}
                tint="light"
                style={styles.headerBlur}
              >
                <View style={styles.headerInner}>
                  <HeaderContent isPro={isPro} greeting={greeting} />
                </View>
              </BlurView>
            )}
          </View>
        </View>

        <Animated.View style={[styles.sheet, sheetAnim]}>
          <View style={styles.sheetInner}>
            <View style={styles.sheetHandle} />
            <View style={styles.row}>
              {HOME_FEATURE_ROW.map((feature) => (
                <HomeEditorialCard
                  key={feature.id}
                  feature={feature}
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
    backgroundColor: '#FAFCFF',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#FAFCFF',
  },
  scrollContent: {
    flexGrow: 0,
  },
  heroZone: {
    width: '100%',
    position: 'relative',
  },
  floatingHeader: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 10,
  },
  headerBlur: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  headerBlurWeb: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: 'rgba(255,255,255,0.88)',
  },
  headerInner: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor:
      Platform.OS === 'android' ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.55)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brand: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 26,
    color: '#152238',
    letterSpacing: -0.8,
  },
  memberBadge: {
    backgroundColor: '#152238',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  memberBadgeText: {
    fontFamily: HomeFonts.bold,
    color: '#fff',
    fontSize: 10,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  greeting: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: '#5C6B7E',
    marginTop: 4,
  },
  sheet: {
    marginTop: -SHEET_OVERLAP,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#FAFCFF',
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
    paddingBottom: 4,
    backgroundColor: '#FAFCFF',
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(21, 34, 56, 0.12)',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'stretch',
  },
})
