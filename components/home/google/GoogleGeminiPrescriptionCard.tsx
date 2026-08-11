import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect } from 'react'
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { Icon } from '../../ui/Icon'
import type { WellnessPrescription } from '../../../utils/homePrescription'

type Props = {
  prescription: WellnessPrescription
  onStart: () => void
}

export function GoogleGeminiPrescriptionCard({
  prescription,
  onStart,
}: Props): React.ReactElement {
  const pulseOpacity = useSharedValue(0.4)

  useEffect(() => {
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 2500 }),
        withTiming(0.4, { duration: 2500 })
      ),
      -1,
      true
    )
  }, [pulseOpacity])

  const glowStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
  }))

  const handleStart = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    onStart()
  }

  return (
    <View style={styles.outerContainer}>
      {/* ── Google 4-Color AI Glowing Gradient Border ───────────────── */}
      <LinearGradient
        colors={['#4285F4', '#EA4335', '#FBBC05', '#34A853']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.borderGradient}
      >
        <View style={styles.cardInner}>
          {/* Faint ambient background glow */}
          <Animated.View style={[styles.innerGlow, glowStyle]} pointerEvents="none" />

          {/* Top Tag Row */}
          <View style={styles.tagRow}>
            <View style={styles.geminiBadge}>
              <Icon name="sparkles" size={13} color="#4285F4" />
              <Text style={styles.geminiBadgeText}>GEMINI AI RECOMMENDED</Text>
            </View>

            <View style={styles.durationChip}>
              <Icon name="timer-outline" size={12} color="#5CE1E6" />
              <Text style={styles.durationText}>{prescription.durationMinutes} min</Text>
            </View>
          </View>

          {/* Title & Description */}
          <Text style={styles.title}>{prescription.title}</Text>
          <Text style={styles.subtitle}>{prescription.subtitle}</Text>
          <Text style={styles.benefitText}>{prescription.benefit}</Text>

          {/* Action Row */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.startBtn}
              onPress={handleStart}
              activeOpacity={0.88}
            >
              <LinearGradient
                colors={['#4285F4', '#34A853']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.btnGradient}
              >
                <Icon name="play" size={16} color="#FFFFFF" />
                <Text style={styles.btnText}>Start Reset · {prescription.durationMinutes}m</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.scienceBadge}>
              <Icon name="shield-checkmark-outline" size={14} color="#8A8FA3" />
              <Text style={styles.scienceText}>Neuro-backed</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  outerContainer: {
    marginBottom: 24,
    borderRadius: 28,
    overflow: 'hidden',
  },
  borderGradient: {
    padding: 2,
    borderRadius: 28,
  },
  cardInner: {
    position: 'relative',
    backgroundColor: '#0F1523',
    borderRadius: 26,
    padding: 20,
    overflow: 'hidden',
  },
  innerGlow: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(66, 133, 244, 0.25)',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  geminiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(66, 133, 244, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(66, 133, 244, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  geminiBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: '#8AB4F8',
  },
  durationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  durationText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#5CE1E6',
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 26,
    color: '#FFFFFF',
    letterSpacing: -0.4,
    lineHeight: 30,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 20,
    marginBottom: 8,
  },
  benefitText: {
    fontFamily: HomeFonts.regular,
    fontSize: 12,
    color: '#8A8FA3',
    lineHeight: 16,
    marginBottom: 18,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  startBtn: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  btnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  btnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  scienceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scienceText: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: '#8A8FA3',
  },
})
