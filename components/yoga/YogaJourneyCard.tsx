import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { getYogaCourseCover } from '../../data/yoga-data'
import { YOGA_IMAGES } from '../../data/yoga-images'
import type { LocalProgramDefinition } from '../../data/yoga-data'
import { nextUnlockedProgramDay } from '../../data/yoga-data'
import YogaTheme from '../../constants/YogaTheme'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'

/** Unique cover per journey (avoids duplicate thumbnails on home row). */
const PROGRAM_COVER_ID: Record<string, string> = {
  'starter-5': 'calm-breath-10',
}

type Props = {
  program: LocalProgramDefinition
  completedDays: string[]
  isActive: boolean
  onPress: () => void
  layout?: 'carousel' | 'full'
}

export const YogaJourneyCard: React.FC<Props> = ({
  program,
  completedDays,
  isActive,
  onPress,
  layout = 'carousel',
}) => {
  const nextDay = nextUnlockedProgramDay(program, completedDays)
  const doneCount = completedDays.length
  const progress = Math.min(doneCount / program.totalDays, 1)
  const coverId = PROGRAM_COVER_ID[program.id] ?? program.days[0]?.courseId
  const cover = (coverId && getYogaCourseCover(coverId)) ?? YOGA_IMAGES.hubHero

  return (
    <TouchableOpacity
      style={[styles.card, layout === 'full' && styles.cardFull, YogaTheme.shadows.card]}
      onPress={onPress}
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={`${program.name}, ${doneCount} of ${program.totalDays} days`}
    >
      <Image source={cover} style={styles.image} resizeMode="cover" />
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {program.name}
        </Text>
        <Text style={styles.sub} numberOfLines={2}>
          {program.description}
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { flex: progress }]} />
          <View style={{ flex: 1 - progress }} />
        </View>
        <Text style={styles.meta}>
          {isActive
            ? `Day ${Math.min(nextDay, program.totalDays)} of ${program.totalDays}`
            : `${program.totalDays} days`}
        </Text>
        <Text style={styles.action}>{isActive ? 'Continue' : 'View journey'}</Text>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 200,
    marginRight: 12,
    borderRadius: YogaTheme.radius.lg,
    overflow: 'hidden',
    backgroundColor: YogaTheme.cardBackground,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  cardFull: {
    width: '100%',
    marginRight: 0,
  },
  image: { width: '100%', height: 130 },
  body: { padding: 14 },
  title: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 20,
    color: '#10271E',
    marginBottom: 4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 16,
    marginBottom: 10,
  },
  progressTrack: {
    height: 4,
    flexDirection: 'row',
    backgroundColor: YogaTheme.surfaceMuted,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: { backgroundColor: HomeStudioTheme.leaf, borderRadius: 2 },
  meta: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: HomeStudioTheme.textMuted,
    marginBottom: 4,
  },
  action: { fontFamily: HomeFonts.bold, fontSize: 14, color: HomeStudioTheme.leaf },
})
