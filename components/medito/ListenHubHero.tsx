import React from 'react'
import { Image, Platform, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import YogaTheme from '../../constants/YogaTheme'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { ListenLibraryCopy } from '../../constants/ListenLibraryCopy'

const HERO_HEIGHT = 260

export const ListenHubHero: React.FC = () => (
  <View style={styles.wrap}>
    <Image
      source={require('../../assets/images/home/home-meditation-hero.webp')}
      style={styles.photo}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
    />
    <LinearGradient
      colors={['transparent', 'rgba(11, 20, 18, 0.12)', 'rgba(11, 20, 18, 0.82)']}
      locations={[0.3, 0.65, 1]}
      style={styles.gradient}
      pointerEvents="none"
    />
    <View style={styles.textBlock} pointerEvents="none">
      <Text style={styles.title}>{ListenLibraryCopy.hubTitle}</Text>
      <Text style={styles.sub}>{ListenLibraryCopy.hubSubtitle}</Text>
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
    borderColor: YogaTheme.borderLight,
    backgroundColor: YogaTheme.surface,
  },
  photo: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    ...Platform.select({
      web: { objectFit: 'cover' as const, objectPosition: 'center 35%' },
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
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 56,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 28,
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 6,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 20,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
})
