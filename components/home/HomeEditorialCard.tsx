import React from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { HomeFonts } from '../../constants/HomeTypography'
import type { HomeFeature } from '../../data/homeFeatures'

type Props = {
  feature: HomeFeature
  onPress: () => void
}

export const HomeEditorialCard: React.FC<Props> = ({ feature, onPress }) => (
  <TouchableOpacity
    style={styles.card}
    onPress={onPress}
    activeOpacity={0.94}
    accessibilityRole="button"
    accessibilityLabel={`${feature.title}. ${feature.ctaLabel}`}
  >
    <View style={styles.imageFrame}>
      <Image source={feature.image} style={styles.image} resizeMode="cover" />
      <View style={[styles.accentLine, { backgroundColor: feature.accentColor }]} />
    </View>
    <View style={styles.body}>
      <Text style={styles.title}>{feature.title}</Text>
      <Text style={styles.subtitle}>{feature.subtitle}</Text>
      <View style={[styles.cta, { backgroundColor: feature.accentColor }]}>
        <Text style={styles.ctaText}>{feature.ctaLabel}</Text>
        <Ionicons name="arrow-forward" size={16} color="#fff" />
      </View>
    </View>
  </TouchableOpacity>
)

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(21, 34, 56, 0.05)',
    ...Platform.select({
      ios: {
        shadowColor: '#152238',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 14,
      },
      android: { elevation: 4 },
      web: { boxShadow: '0 6px 20px rgba(21, 34, 56, 0.07)' },
      default: {},
    }),
  },
  imageFrame: {
    aspectRatio: 4 / 5,
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#E8EDF3',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  accentLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
  },
  body: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 2,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 19,
    color: '#152238',
    letterSpacing: -0.35,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#5C6B7E',
    marginBottom: 10,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#fff',
  },
})
