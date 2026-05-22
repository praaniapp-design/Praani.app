import React from 'react'
import { Image, Platform, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { HomeFonts } from '../../constants/HomeTypography'
import { YOGA_IMAGES } from '../../data/yoga-images'

const HERO_HEIGHT = 200

export const YogaHubHero: React.FC = () => (
  <View style={styles.wrap}>
    <Image
      source={YOGA_IMAGES.hubHero}
      style={styles.photo}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
    />
    <LinearGradient
      colors={['transparent', 'rgba(12, 18, 32, 0.12)', 'rgba(12, 18, 32, 0.78)']}
      locations={[0.35, 0.7, 1]}
      style={styles.gradient}
      pointerEvents="none"
    />
    <View style={styles.textBlock} pointerEvents="none">
      <Text style={styles.title}>Start your morning gently</Text>
      <Text style={styles.sub}>
        Real class structure — center, standing flow, floor work, savasana.
      </Text>
    </View>
  </View>
)

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginBottom: 16,
    height: HERO_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(21, 34, 56, 0.06)',
    backgroundColor: '#E8EDF3',
  },
  photo: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    ...Platform.select({
      web: { objectFit: 'cover' as const, objectPosition: 'center 40%' },
      default: {},
    }),
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  textBlock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingBottom: 16,
    paddingTop: 48,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 24,
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.92)',
    lineHeight: 18,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
})
