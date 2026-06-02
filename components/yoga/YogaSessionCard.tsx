import React from 'react'
import { Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { getYogaCourseCover } from '../../data/yoga-data'
import { getPoseIllustration } from '../../data/yoga-pose-illustrations'
import type { YogaCourse } from '../../data/yoga-types'
import YogaTheme from '../../constants/YogaTheme'
import { YogaSessionGridCard } from './YogaSessionGridCard'

type Props = {
  course: YogaCourse
  onPress: () => void
  variant?: 'carousel' | 'grid' | 'premium'
}

export const YogaSessionCard: React.FC<Props> = ({ course, onPress, variant = 'carousel' }) => {
  const imageSource =
    getYogaCourseCover(course.id) ?? getPoseIllustration(course.thumbnail_pose_slug)

  if (variant === 'grid') {
    return <YogaSessionGridCard course={course} onPress={onPress} />
  }

  if (variant === 'premium') {
    return (
      <TouchableOpacity
        style={[styles.premiumCard, YogaTheme.shadows.card]}
        onPress={onPress}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel={`${course.name}, ${course.duration_minutes} minutes`}
      >
        <Image source={imageSource} style={styles.premiumImage} resizeMode="cover" />
        <View style={styles.premiumBody}>
          <Text style={styles.premiumMeta}>
            {course.level} · {course.duration_minutes} min
          </Text>
          <Text style={styles.premiumTitle} numberOfLines={2}>
            {course.name}
          </Text>
          <Text style={styles.premiumBenefit} numberOfLines={2}>
            {course.benefit_headline}
          </Text>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <TouchableOpacity
      style={[styles.card, YogaTheme.shadows.card]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <ImageBackground source={imageSource} style={styles.image} resizeMode="cover">
        <LinearGradient
          colors={['transparent', 'rgba(26, 107, 74, 0.35)', 'rgba(28, 25, 23, 0.88)']}
          locations={[0, 0.35, 1]}
          style={styles.overlay}
        >
          <View style={styles.metaBadge}>
            <Text style={styles.metaText}>
              {course.level} · {course.duration_minutes} min
            </Text>
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {course.name}
          </Text>
          <Text style={styles.benefit} numberOfLines={1}>
            {course.benefit_headline}
          </Text>
        </LinearGradient>
      </ImageBackground>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 200,
    height: 148,
    borderRadius: YogaTheme.radius.lg,
    overflow: 'hidden',
    marginRight: 12,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  image: { width: '100%', height: '100%' },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 12,
  },
  metaBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: YogaTheme.radius.pill,
    marginBottom: 8,
  },
  metaText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  benefit: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 12,
    fontWeight: '600',
  },
  premiumCard: {
    marginHorizontal: YogaTheme.spacing.lg,
    borderRadius: YogaTheme.radius.lg,
    overflow: 'hidden',
    backgroundColor: YogaTheme.cardBackground,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  premiumImage: { width: '100%', height: 180 },
  premiumBody: {
    padding: 14,
    backgroundColor: YogaTheme.cardBackground,
  },
  premiumMeta: {
    ...YogaTheme.typography.tag,
    color: YogaTheme.textMuted,
    marginBottom: 4,
  },
  premiumTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: YogaTheme.textPrimary,
    marginBottom: 4,
  },
  premiumBenefit: {
    fontSize: 14,
    color: YogaTheme.textSecondary,
    lineHeight: 20,
  },
})
