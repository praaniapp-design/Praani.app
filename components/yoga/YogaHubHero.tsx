import YogaTheme from '../../constants/YogaTheme'
import React from 'react'
import { Image, Platform, StyleSheet, Text, View } from 'react-native'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { YOGA_IMAGES } from '../../data/yoga-images'

export const YogaHubHero: React.FC = () => (
  <View style={styles.wrap}>
    <Image
      source={YOGA_IMAGES.hubHero}
      style={styles.photo}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
    />
    <View style={styles.body}>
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
    borderRadius: PraaniTheme.radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    backgroundColor: PraaniTheme.card,
    ...PraaniTheme.shadowCard,
  },
  photo: {
    width: '100%',
    height: 176,
    ...Platform.select({
      web: { objectFit: 'cover' as const, objectPosition: 'center 40%' },
      default: {},
    }),
  },
  body: {
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 24,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    lineHeight: 28,
    marginBottom: 4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 18,
  },
})
