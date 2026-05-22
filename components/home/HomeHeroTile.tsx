import React, { useEffect } from 'react'
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { HomeFonts } from '../../constants/HomeTypography'
import type { HomeFeature } from '../../data/homeFeatures'

type Props = {
  feature: HomeFeature
  height: number
  onPress: () => void
}

export const HomeHeroTile: React.FC<Props> = ({ feature, height, onPress }) => {
  const scale = useSharedValue(1)

  useEffect(() => {
    scale.value = withTiming(1.04, { duration: 900 })
  }, [scale])

  const imageAnim = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  return (
    <TouchableOpacity
      style={[styles.tile, { height }]}
      onPress={onPress}
      activeOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={`${feature.title}. ${feature.ctaLabel}`}
    >
      <Animated.View style={[styles.imageWrap, imageAnim]}>
        <ImageBackground source={feature.image} style={styles.image} resizeMode="cover">
          <LinearGradient
            colors={['transparent', 'rgba(12, 18, 32, 0.15)', 'rgba(12, 18, 32, 0.82)']}
            locations={[0.45, 0.75, 1]}
            style={styles.gradient}
          >
            <View style={styles.bottom}>
              <Text style={styles.eyebrow}>Guided library</Text>
              <Text style={styles.title}>{feature.title}</Text>
              <Text style={styles.subtitle}>{feature.subtitle}</Text>
              <View style={[styles.cta, { backgroundColor: feature.accentColor }]}>
                <Text style={styles.ctaText}>{feature.ctaLabel}</Text>
                <Ionicons name="arrow-forward" size={18} color="#fff" />
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>
      </Animated.View>
    </TouchableOpacity>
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
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 36,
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
    fontFamily: HomeFonts.extraBold,
    color: '#fff',
    fontSize: 34,
    letterSpacing: -1,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 15,
    marginBottom: 12,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    paddingVertical: 14,
    paddingLeft: 22,
    paddingRight: 18,
    borderRadius: 999,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    color: '#fff',
    fontSize: 15,
  },
})
