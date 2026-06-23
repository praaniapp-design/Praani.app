import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  ImageBackground,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import type { HomeFeature } from '../../data/homeFeatures'
import { getHomeHeroEyebrow } from '../../utils/homeHeroFeature'
import type { DayPhase } from '../../utils/homeTheme'
import { DAY_PHASE_TINT } from '../../utils/homeTheme'

const ROTATE_MS = 6500
const FADE_MS = 500

type Props = {
  slides: HomeFeature[]
  initialIndex: number
  height: number
  greetingLabel: string
  displayName?: string | null
  isPro?: boolean
  dayPhase: DayPhase
  headerTop: number
  onOpenSlide: (feature: HomeFeature) => void
}

export function HomeRotatingHero({
  slides,
  initialIndex,
  height,
  greetingLabel,
  displayName,
  isPro = false,
  dayPhase,
  headerTop,
  onOpenSlide,
}: Props): React.ReactElement {
  const [index, setIndex] = useState(initialIndex % slides.length)
  const [reduceMotion, setReduceMotion] = useState(false)
  const indexRef = useRef(index)
  indexRef.current = index

  const imageOpacity = useSharedValue(1)
  const textOpacity = useSharedValue(1)

  const slide = slides[index]
  const eyebrow = getHomeHeroEyebrow(slide)
  const nameLine = displayName?.trim() ? displayName.trim() : 'Hey Linda'

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion)
  }, [])

  const goTo = useCallback(
    (next: number) => {
      const len = slides.length
      const target = ((next % len) + len) % len
      imageOpacity.value = withTiming(0, { duration: FADE_MS }, (finished) => {
        if (!finished) {
          return
        }
        runOnJS(setIndex)(target)
        imageOpacity.value = withTiming(1, { duration: FADE_MS })
        textOpacity.value = 0
        textOpacity.value = withTiming(1, { duration: FADE_MS })
      })
    },
    [imageOpacity, textOpacity, slides.length]
  )

  useEffect(() => {
    if (reduceMotion || slides.length < 2) {
      return
    }
    const id = setInterval(() => {
      goTo(indexRef.current + 1)
    }, ROTATE_MS)
    return () => clearInterval(id)
  }, [goTo, reduceMotion, slides.length])

  const imageAnim = useAnimatedStyle(() => ({
    opacity: imageOpacity.value,
  }))
  const textAnim = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }))

  const onPress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    onOpenSlide(slide)
  }

  return (
    <Pressable
      style={[styles.tile, { height }]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${slide.title}. ${slide.subtitle}`}
    >
      <Animated.View style={[StyleSheet.absoluteFill, imageAnim]}>
        <ImageBackground source={slide.image} style={styles.image} resizeMode="cover">
          <LinearGradient
            colors={[DAY_PHASE_TINT[dayPhase], 'transparent']}
            locations={[0, 0.55]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.28)', 'transparent']}
            locations={[0, 0.38]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <LinearGradient
            colors={['transparent', 'rgba(12, 18, 32, 0.15)', 'rgba(12, 18, 32, 0.82)']}
            locations={[0.45, 0.75, 1]}
            style={styles.gradient}
          >
            <View style={[styles.topZone, { paddingTop: headerTop }]}>
              <Text style={styles.greetingLabel}>{greetingLabel.toUpperCase()}</Text>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{nameLine}</Text>
                {isPro ? (
                  <View style={styles.memberBadge}>
                    <Text style={styles.memberBadgeText}>Member</Text>
                  </View>
                ) : null}
              </View>
            </View>

            <Animated.View style={[styles.bottom, textAnim]}>
              <Text style={styles.eyebrow}>{eyebrow}</Text>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.subtitle}>{slide.subtitle}</Text>
              <View style={styles.dots}>
                {slides.map((s, i) => (
                  <Pressable
                    key={s.id}
                    onPress={(e) => {
                      e.stopPropagation?.()
                      goTo(i)
                    }}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Show ${s.title}`}
                  >
                    <View style={[styles.dot, i === index && styles.dotActive]} />
                  </Pressable>
                ))}
              </View>
            </Animated.View>
          </LinearGradient>
        </ImageBackground>
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  tile: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#121826',
  },
  image: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gradient: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 36,
  },
  topZone: {
    gap: 6,
  },
  greetingLabel: {
    fontFamily: HomeFonts.semiBold,
    color: 'rgba(255,255,255,0.78)',
    fontSize: 11,
    letterSpacing: 2.5,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  name: {
    fontFamily: DisplayFonts.bold,
    color: '#fff',
    fontSize: 30,
    letterSpacing: -0.5,
  },
  memberBadge: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(255,255,255,0.18)',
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
  bottom: {
    gap: 6,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    color: 'rgba(255,255,255,0.72)',
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: DisplayFonts.bold,
    color: '#fff',
    fontSize: 42,
    letterSpacing: -1.2,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 15,
    marginBottom: 4,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  dotActive: {
    width: 22,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
})
