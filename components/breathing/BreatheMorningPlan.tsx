import React from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { MORNING_ROUTINE } from '../../data/breathingTechniques'
import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  onStart: () => void
}

const CARD_HEIGHT = 200
const totalMin = MORNING_ROUTINE.steps.reduce((sum, s) => sum + s.durationSec, 0) / 60

export const BreatheMorningPlan: React.FC<Props> = ({ onStart }) => (
  <View style={styles.wrap}>
    <Text style={styles.sectionLabel}>{"Today's program"}</Text>
    <TouchableOpacity
      style={styles.card}
      onPress={onStart}
      activeOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={`${MORNING_ROUTINE.title}. ${totalMin} minute routine. Start step 1 of 2`}
    >
      <Image
        source={MORNING_ROUTINE.image}
        style={styles.photo}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <LinearGradient
        colors={['transparent', 'rgba(12, 18, 32, 0.08)', 'rgba(12, 18, 32, 0.82)']}
        locations={[0.4, 0.65, 1]}
        style={styles.gradient}
        pointerEvents="none"
      />

      <View style={styles.badge}>
        <Ionicons name="sunny-outline" size={14} color="#fff" />
        <Text style={styles.badgeText}>{Math.round(totalMin)} min · 2 steps</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.title}>{MORNING_ROUTINE.title}</Text>
        <Text style={styles.subtitle} numberOfLines={2}>
          Box breathing, then coherent breath — before your first meeting
        </Text>
        <View style={styles.startRow}>
          <View style={styles.playCircle}>
            <Ionicons name="play" size={20} color="#fff" style={styles.playIcon} />
          </View>
          <Text style={styles.startText}>Start</Text>
        </View>
      </View>
    </TouchableOpacity>
  </View>
)

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 8,
  },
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
      web: { objectFit: 'cover' as const, objectPosition: 'center 35%' },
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
    paddingBottom: 16,
    paddingTop: 40,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    color: '#fff',
    fontSize: 22,
    letterSpacing: -0.4,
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
    marginBottom: 12,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  startRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  playCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0D9488',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: { marginLeft: 3 },
  startText: {
    fontFamily: HomeFonts.bold,
    color: '#fff',
    fontSize: 16,
  },
})
