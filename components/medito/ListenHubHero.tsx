import React from 'react'
import { Image, Platform, StyleSheet, Text, View } from 'react-native'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { ListenLibraryCopy } from '../../constants/ListenLibraryCopy'

export const ListenHubHero: React.FC = () => (
  <View style={styles.wrap}>
    <Image
      source={require('../../assets/images/home/home-meditation-hero.webp')}
      style={styles.photo}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
    />
    <View style={styles.body}>
      <Text style={styles.title}>{ListenLibraryCopy.hubTitle}</Text>
      <Text style={styles.sub}>{ListenLibraryCopy.hubSubtitle}</Text>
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
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    ...PraaniTheme.shadowCard,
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
    fontFamily: HomeFonts.extraBold,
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
