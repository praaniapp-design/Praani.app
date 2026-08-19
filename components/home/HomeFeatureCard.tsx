import React from 'react'
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import type { HomeFeature } from '../../data/homeFeatures'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'

const CARD_WIDTH = 200
const CARD_HEIGHT = 250

type Props = {
  feature: HomeFeature
  onPress: () => void
}

export const HomeFeatureCard: React.FC<Props> = ({ feature, onPress }) => (
  <TouchableOpacity
    style={styles.card}
    onPress={onPress}
    activeOpacity={0.9}
    accessibilityRole="button"
    accessibilityLabel={feature.title}
  >
    <ImageBackground source={feature.image} style={styles.image} resizeMode="cover">
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.75)']} style={styles.gradient}>
        <View style={[styles.accentBar, { backgroundColor: feature.accentColor }]} />
        <Text style={styles.title}>{feature.title}</Text>
        <Text style={styles.subtitle} numberOfLines={2}>
          {feature.subtitle}
        </Text>
      </LinearGradient>
    </ImageBackground>
  </TouchableOpacity>
)

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    marginRight: 10,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#e8e8e8',
    elevation: 2,
    shadowColor: HomeStudioTheme.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  gradient: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    paddingTop: 48,
  },
  accentBar: {
    width: 28,
    height: 3,
    borderRadius: 2,
    marginBottom: 8,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13,
    lineHeight: 17,
  },
})
