import React, { useEffect } from 'react'
import { ImageBackground, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'
import type { DayPhase } from '../../utils/homeTheme'
import { DAY_PHASE_TINT } from '../../utils/homeTheme'
import type { HomeFeature } from '../../data/homeFeatures'

type Props = {
  feature: HomeFeature
  height: number
  greetingLabel: string
  displayName?: string | null
  isPro?: boolean
  dayPhase: DayPhase
  headerTop: number
  eyebrow?: string
  showCta?: boolean
  onPress?: () => void
}

export const HomeHeroTile: React.FC<Props> = ({
  feature,
  height,
  greetingLabel,
  displayName,
  isPro = false,
  dayPhase,
  headerTop,
  eyebrow = 'Guided audio',
  showCta = true,
  onPress,
}) => {
  const opacity = useSharedValue(0)

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 600 })
  }, [opacity])

  const fadeAnim = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  const nameLine = displayName?.trim() ? displayName.trim() : 'there'

  const content = (
    <Animated.View style={[styles.imageWrap, fadeAnim]}>
      <ImageBackground source={feature.image} style={styles.image} resizeMode="cover">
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

          <View style={styles.bottom}>
            <Text style={styles.eyebrow}>{eyebrow}</Text>
            <Text style={styles.title}>{feature.title}</Text>
            <Text style={[styles.subtitle, !showCta && styles.subtitleNoCta]}>
              {feature.subtitle}
            </Text>
            {showCta ? (
              <View style={[styles.cta, { backgroundColor: feature.accentColor }]}>
                <Text style={styles.ctaText}>{feature.ctaLabel}</Text>
                <Icon name="arrow-forward" size={16} color="#fff" />
              </View>
            ) : null}
          </View>
        </LinearGradient>
      </ImageBackground>
    </Animated.View>
  )

  if (showCta && onPress) {
    return (
      <TouchableOpacity
        style={[styles.tile, { height }]}
        onPress={onPress}
        activeOpacity={0.92}
        accessibilityRole="button"
        accessibilityLabel={`${feature.title}. ${feature.ctaLabel}`}
      >
        {content}
      </TouchableOpacity>
    )
  }

  return (
    <View
      style={[styles.tile, { height }]}
      accessibilityRole="image"
      accessibilityLabel={feature.title}
    >
      {content}
    </View>
  )
}

const styles = StyleSheet.create({
  tile: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#121826',
  },
  imageWrap: {
    flex: 1,
    width: '100%',
    height: '100%',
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
    marginBottom: 12,
  },
  subtitleNoCta: {
    marginBottom: 0,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    paddingVertical: 16,
    paddingLeft: 22,
    paddingRight: 18,
    borderRadius: 999,
    ...Platform.select({
      ios: {
        shadowColor: HomeStudioTheme.ink,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.28,
        shadowRadius: 10,
      },
      android: { elevation: 6 },
      web: { boxShadow: '0 8px 24px rgba(0, 0, 0, 0.28)' },
      default: {},
    }),
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    color: '#fff',
    fontSize: 15,
  },
})
