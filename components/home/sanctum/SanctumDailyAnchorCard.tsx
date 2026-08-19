import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { PraaniTheme } from '../../../constants/HomeStudioTheme'
import { Icon } from '../../ui/Icon'
import type { WellnessPrescription } from '../../../utils/homePrescription'

type Props = {
  prescription: WellnessPrescription
  onStart: () => void
}

export function SanctumDailyAnchorCard({ prescription, onStart }: Props): React.ReactElement {
  const handleStart = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    onStart()
  }

  return (
    <View style={styles.cardContainer}>
      <LinearGradient
        colors={['rgba(255, 255, 255, 0.92)', 'rgba(248, 245, 240, 0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardInner}
      >
        {/* Soft ambient background glow */}
        <View style={styles.bgGlowOrb} />

        {/* Top Badges */}
        <View style={styles.tagRow}>
          <View style={styles.anchorBadge}>
            <Icon name="sparkle" size={11} color={PraaniTheme.primary} />
            <Text style={styles.anchorBadgeText}>DAILY ANCHOR PRACTICE</Text>
          </View>

          <View style={styles.durationPill}>
            <Icon name="timer-outline" size={12} color={PraaniTheme.primary} />
            <Text style={styles.durationText}>{prescription.durationMinutes} Min</Text>
          </View>
        </View>

        {/* Title & Explanations */}
        <Text style={styles.title}>{prescription.title}</Text>
        <Text style={styles.subtitle}>{prescription.subtitle}</Text>
        <Text style={styles.benefitText}>{prescription.benefit}</Text>

        {/* Action Row */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.startBtn} onPress={handleStart} activeOpacity={0.88}>
            <Icon name="play" size={16} color={PraaniTheme.ink} />
            <Text style={styles.btnText}>Begin Practice · {prescription.durationMinutes}m</Text>
          </TouchableOpacity>

          <View style={styles.metaBadge}>
            <Icon name="shield-checkmark-outline" size={13} color={PraaniTheme.sub} />
            <Text style={styles.metaText}>Evidence-Based</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 24,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  cardInner: {
    position: 'relative',
    padding: 22,
    overflow: 'hidden',
  },
  bgGlowOrb: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(46, 94, 78, 0.1)',
    pointerEvents: 'none',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  anchorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: PraaniTheme.primaryLight,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
  },
  anchorBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.3,
    color: PraaniTheme.primary,
  },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: PraaniTheme.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  durationText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: PraaniTheme.primary,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    lineHeight: 32,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    lineHeight: 20,
    marginBottom: 8,
  },
  benefitText: {
    fontFamily: HomeFonts.regular,
    fontSize: 12,
    color: PraaniTheme.muted,
    lineHeight: 16,
    marginBottom: 20,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: PraaniTheme.card,
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  btnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: PraaniTheme.sub,
  },
})
