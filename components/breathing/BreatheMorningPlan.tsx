import React from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { MORNING_ROUTINE } from '../../data/breathingTechniques'
import BreatheTheme from '../../constants/BreatheTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'

type Props = {
  onStart: () => void
}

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
      <View style={styles.imageWrap}>
        <Image
          source={MORNING_ROUTINE.image}
          style={styles.photo}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
        <View style={styles.badge}>
          <Icon name="sunny-outline" size={14} color="#fff" />
          <Text style={styles.badgeText}>{Math.round(totalMin)} min · 2 steps</Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>{MORNING_ROUTINE.title}</Text>
        <Text style={styles.subtitle} numberOfLines={2}>
          Box breathing, then coherent breath — before your first meeting
        </Text>
        <View style={styles.startRow}>
          <View style={styles.playCircle}>
            <Icon name="play" size={20} color="#fff" style={styles.playIcon} />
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
    paddingHorizontal: PraaniTheme.spacing.lg,
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: BreatheTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    marginBottom: 12,
  },
  card: {
    marginHorizontal: PraaniTheme.spacing.lg,
    borderRadius: PraaniTheme.radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: BreatheTheme.borderLight,
    backgroundColor: PraaniTheme.card,
    ...PraaniTheme.shadowHero,
  },
  imageWrap: {
    width: '100%',
    height: 160,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
    ...Platform.select({
      web: { objectFit: 'cover' as const, objectPosition: 'center 35%' },
      default: {},
    }),
  },
  badge: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(26, 43, 37, 0.68)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BreatheTheme.radius.pill,
  },
  badgeText: {
    fontFamily: HomeFonts.bold,
    color: '#fff',
    fontSize: 12,
  },
  body: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    color: PraaniTheme.ink,
    fontSize: 22,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    color: HomeStudioTheme.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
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
    backgroundColor: '#3E7564',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: { marginLeft: 3 },
  startText: {
    fontFamily: HomeFonts.bold,
    color: PraaniTheme.ink,
    fontSize: 16,
  },
})
