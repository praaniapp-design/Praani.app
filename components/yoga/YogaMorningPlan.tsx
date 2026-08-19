import React from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { MORNING_ROUTINE } from '../../data/yoga-data'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'
import { Icon } from '../ui/Icon'

type Props = {
  onStart: () => void
}

export const YogaMorningPlan: React.FC<Props> = ({ onStart }) => (
  <View style={styles.wrap}>
    <Text style={styles.sectionLabel}>{"Today's routine"}</Text>
    <TouchableOpacity
      style={styles.card}
      onPress={onStart}
      activeOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={`${MORNING_ROUTINE.title}. Morning routine. Start step 1 of 2`}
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
          <Text style={styles.badgeText}>{MORNING_ROUTINE.steps.length} steps · ~22 min</Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>{MORNING_ROUTINE.title}</Text>
        <Text style={styles.subtitle} numberOfLines={2}>
          {MORNING_ROUTINE.steps[0].label} — then steady breath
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
    borderRadius: PraaniTheme.radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    backgroundColor: PraaniTheme.card,
    ...PraaniTheme.shadowCard,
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
    borderRadius: YogaTheme.radius.pill,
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
    fontFamily: HomeFonts.extraBold,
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
