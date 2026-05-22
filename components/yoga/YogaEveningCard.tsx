import React from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { DAILY_EVENING_PICK } from '../../data/yoga-data'
import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  onStart: () => void
}

const CARD_HEIGHT = 160

export const YogaEveningCard: React.FC<Props> = ({ onStart }) => (
  <View style={styles.wrap}>
    <Text style={styles.sectionLabel}>Evening</Text>
    <TouchableOpacity
      style={styles.card}
      onPress={onStart}
      activeOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={`${DAILY_EVENING_PICK.title}. ${DAILY_EVENING_PICK.subtitle}`}
    >
      <Image
        source={DAILY_EVENING_PICK.image}
        style={styles.photo}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <LinearGradient
        colors={['transparent', 'rgba(12, 18, 32, 0.1)', 'rgba(12, 18, 32, 0.85)']}
        locations={[0.35, 0.6, 1]}
        style={styles.gradient}
        pointerEvents="none"
      />

      <View style={styles.badge}>
        <Ionicons name="moon-outline" size={14} color="#fff" />
        <Text style={styles.badgeText}>Wind-down</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.title}>{DAILY_EVENING_PICK.title}</Text>
        <Text style={styles.subtitle} numberOfLines={2}>
          {DAILY_EVENING_PICK.subtitle}
        </Text>
        <View style={styles.startRow}>
          <Text style={styles.startText}>Start</Text>
          <Ionicons name="arrow-forward" size={16} color="#fff" />
        </View>
      </View>
    </TouchableOpacity>
  </View>
)

const styles = StyleSheet.create({
  wrap: { marginBottom: 8 },
  sectionLabel: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: YogaTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  card: {
    marginHorizontal: YogaTheme.spacing.lg,
    height: CARD_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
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
  badge: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: YogaTheme.radius.pill,
  },
  badgeText: {
    fontFamily: HomeFonts.bold,
    color: '#fff',
    fontSize: 12,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingBottom: 14,
    paddingTop: 32,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    color: '#fff',
    fontSize: 20,
    letterSpacing: -0.3,
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  startRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  startText: {
    fontFamily: HomeFonts.bold,
    color: '#fff',
    fontSize: 15,
  },
})
