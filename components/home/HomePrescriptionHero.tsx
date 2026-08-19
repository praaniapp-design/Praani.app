import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import type { Prescription } from '../../utils/homePrescription'
import type { DayPhase } from '../../utils/homeTheme'
import type { WellnessRecommendation } from '../../utils/wellnessRecommender'
import { Icon } from '../ui/Icon'

const HERO_IMAGES = {
  yoga: require('../../assets/images/home/home-yoga-portrait.webp'),
  breathe: require('../../assets/images/home/home-breathe-portrait.webp'),
  meditate: require('../../assets/images/home/home-meditation-hero.webp'),
} as const

function prescriptionEyebrow(phase: DayPhase): string {
  if (phase === 'evening' || phase === 'night') {
    return 'FOR TONIGHT'
  }
  if (phase === 'morning') {
    return 'FOR THIS MORNING'
  }
  return 'FOR TODAY'
}

function heroImageFor(rec: WellnessRecommendation) {
  if (rec.route === 'GuidedSession') {
    return HERO_IMAGES.yoga
  }
  if (rec.route === 'BreathingSession') {
    return HERO_IMAGES.breathe
  }
  return HERO_IMAGES.meditate
}

type Props = {
  dayPhase: DayPhase
  prescription: Prescription
  ringProgress: number
  onPlay: (rec: WellnessRecommendation) => void
}

export function HomePrescriptionHero({
  dayPhase,
  prescription,
  ringProgress,
  onPlay,
}: Props): React.ReactElement {
  const onPressPlay = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    onPlay(prescription.recommendation)
  }

  const doneToday = ringProgress >= 1

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPressPlay}
      activeOpacity={0.93}
      accessibilityRole="button"
      accessibilityLabel={`Start ${prescription.title}, ${prescription.durationLabel}`}
    >
      <Image
        source={heroImageFor(prescription.recommendation)}
        style={styles.image}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['rgba(10,11,20,0.1)', 'rgba(10,11,20,0.55)', 'rgba(10,11,20,0.92)']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.eyebrow}>{prescriptionEyebrow(dayPhase)}</Text>
          {doneToday ? (
            <View style={styles.doneChip}>
              <Icon name="checkmark" size={11} color="#0A0B14" />
              <Text style={styles.doneChipText}>Done today</Text>
            </View>
          ) : null}
        </View>

        <View>
          <Text style={styles.title}>{prescription.title}</Text>
          <Text style={styles.sub} numberOfLines={2}>
            {prescription.benefit}
          </Text>

          <View style={styles.bottomRow}>
            <View style={styles.durationChip}>
              <Icon name="time-outline" size={13} color="#E5E7EB" />
              <Text style={styles.durationText}>{prescription.durationLabel}</Text>
            </View>
            <View style={styles.playBtn}>
              <Icon name="play" size={15} color="#0A0B14" />
              <Text style={styles.playText}>Start</Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    marginTop: 16,
    marginBottom: 16,
    height: 240,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  image: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  content: {
    flex: 1,
    padding: 22,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: HomeStudioTheme.leaf,
  },
  doneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: HomeStudioTheme.leaf,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  doneChipText: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: '#0A0B14',
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 30,
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 20,
    marginTop: 6,
    maxWidth: '92%',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  durationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  durationText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#E5E7EB',
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  playText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#0A0B14',
    letterSpacing: -0.1,
  },
})
