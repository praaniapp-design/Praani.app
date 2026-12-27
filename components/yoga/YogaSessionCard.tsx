import React from 'react'
import { Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { getYogaCourseCover } from '../../data/yoga-data'
import { getPoseIllustration } from '../../data/yoga-pose-illustrations'
import type { YogaCourse } from '../../data/yoga-types'
import YogaTheme from '../../constants/YogaTheme'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { YogaSessionGridCard } from './YogaSessionGridCard'

type Props = {
  course: YogaCourse
  onPress: () => void
  variant?: 'carousel' | 'grid' | 'premium'
  locked?: boolean
}

export const YogaSessionCard: React.FC<Props> = ({
  course,
  onPress,
  variant = 'carousel',
  locked,
}) => {
  const imageSource =
    getYogaCourseCover(course.id) ?? getPoseIllustration(course.thumbnail_pose_slug)

  if (variant === 'grid') {
    return <YogaSessionGridCard course={course} onPress={onPress} locked={locked} />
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
        <View style={styles.metaBadge}>
          <Text style={styles.metaText}>
            {course.level} · {course.duration_minutes} min
          </Text>
        </View>
      </ImageBackground>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {course.name}
        </Text>
        <Text style={styles.benefit} numberOfLines={2}>
          {course.benefit_headline}
        </Text>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 208,
    borderRadius: YogaTheme.radius.lg,
    overflow: 'hidden',
    marginRight: 12,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    backgroundColor: YogaTheme.cardBackground,
  },
  image: {
    width: '100%',
    height: 128,
    justifyContent: 'flex-end',
  },
  metaBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: YogaTheme.radius.pill,
    marginBottom: 10,
    marginLeft: 10,
  },
  metaText: {
    color: '#10271E',
    fontSize: 11,
    fontFamily: HomeFonts.bold,
  },
  body: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: YogaTheme.cardBackground,
  },
  title: {
    color: YogaTheme.textPrimary,
    fontSize: 16,
    fontFamily: 'Fraunces_400Regular',
    marginBottom: 4,
    lineHeight: 20,
  },
  benefit: {
    color: YogaTheme.textSecondary,
    fontSize: 14,
    fontFamily: HomeFonts.medium,
    lineHeight: 17,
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
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: HomeStudioTheme.leaf,
    marginBottom: 4,
  },
  premiumTitle: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 22,
    color: YogaTheme.textPrimary,
    marginBottom: 4,
  },
  premiumBenefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 20,
  },
})
