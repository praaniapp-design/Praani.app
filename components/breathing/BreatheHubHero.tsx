import React from 'react'
import { Image, Platform, StyleSheet, Text, View } from 'react-native'
import BreatheTheme from '../../constants/BreatheTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { BREATHE_IMAGES } from '../../data/breathingTechniques'

export const BreatheHubHero: React.FC = () => (
  <View style={styles.wrap}>
    <Image
      source={BREATHE_IMAGES.hubHero}
      style={styles.photo}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
    />
    <View style={styles.body}>
      <Text style={styles.title}>Breathe when you need it</Text>
      <Text style={styles.sub}>Short guided sessions for stress, focus, and sleep.</Text>
    </View>
  </View>
)

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: PraaniTheme.radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: BreatheTheme.borderLight,
    backgroundColor: PraaniTheme.card,
    ...PraaniTheme.shadowHero,
  },
  photo: {
    width: '100%',
    height: 176,
    ...Platform.select({
      web: { objectFit: 'cover' as const, objectPosition: 'center 35%' },
      default: {},
    }),
  },
  body: {
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 26,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    lineHeight: 30,
    marginBottom: 4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 20,
  },
})
