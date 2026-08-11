import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import * as Haptics from 'expo-haptics'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { Icon } from '../../ui/Icon'
import type { WellnessPrescription } from '../../../utils/homePrescription'

type Props = {
  prescription: WellnessPrescription
  onStart: () => void
}

const HERO_IMAGE = require('../../../assets/images/yoga/courses/morning-flow.webp')

export function BrightDailyHeroView({
  prescription,
  onStart,
}: Props): React.ReactElement {
  const handlePlay = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    onStart()
  }

  return (
    <View style={styles.cardContainer}>
      <Image source={HERO_IMAGE} style={styles.image} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(17, 24, 39, 0.05)', 'rgba(17, 24, 39, 0.55)', 'rgba(17, 24, 39, 0.92)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={styles.tagPill}>
            <Text style={styles.tagText}>RECOMMENDED PRACTICE</Text>
          </View>
          <View style={styles.durationPill}>
            <Icon name="timer-outline" size={12} color="#FFFFFF" />
            <Text style={styles.durationText}>{prescription.durationMinutes} min</Text>
          </View>
        </View>

        <View style={styles.bottomSection}>
          <Text style={styles.title}>{prescription.title}</Text>
          <Text style={styles.subtitle}>{prescription.subtitle}</Text>

          <TouchableOpacity style={styles.playBtn} onPress={handlePlay} activeOpacity={0.9}>
            <Icon name="play" size={15} color="#111827" />
            <Text style={styles.playBtnText}>Begin Practice</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  cardContainer: {
    height: 240,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#786450',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
      },
      android: { elevation: 4 },
      web: { boxShadow: '0 8px 24px rgba(120, 100, 80, 0.12)' },
      default: {},
    }),
  },
  image: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  tagText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: '#FFFFFF',
  },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  durationText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  bottomSection: {
    marginTop: 'auto',
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: '#FFFFFF',
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 3,
    marginBottom: 14,
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  playBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#111827',
  },
})
