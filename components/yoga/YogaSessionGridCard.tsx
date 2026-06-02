import React from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { getYogaCourseCover } from '../../data/yoga-data'
import { getPoseIllustration } from '../../data/yoga-pose-illustrations'
import type { YogaCourse } from '../../data/yoga-types'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  course: YogaCourse
  onPress: () => void
}

/**
 * Explore 2-column card: photo on top, text in white strip below.
 * Separate component avoids web TouchableOpacity / variant layout bugs.
 */
export const YogaSessionGridCard: React.FC<Props> = ({ course, onPress }) => {
  const imageSource =
    getYogaCourseCover(course.id) ?? getPoseIllustration(course.thumbnail_pose_slug)

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={`${course.name}, ${course.duration_minutes} minutes`}
      style={styles.pressable}
    >
      <View style={[styles.card, YogaTheme.shadows.card]}>
        <View style={styles.imageWrap}>
          <Image source={imageSource} style={styles.image} resizeMode="cover" />
        </View>
        <View style={styles.body}>
          <Text style={styles.tag}>
            {course.level} · {course.duration_minutes} min
          </Text>
          <Text style={styles.title} numberOfLines={2}>
            {course.name}
          </Text>
          <Text style={styles.benefit} numberOfLines={2}>
            {course.benefit_headline}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const IMAGE_HEIGHT = 128

const styles = StyleSheet.create({
  pressable: {
    width: '100%',
    ...(Platform.OS === 'web' ? ({ display: 'flex', flexDirection: 'column' } as const) : null),
  },
  card: {
    width: '100%',
    flexDirection: 'column',
    borderRadius: YogaTheme.radius.lg,
    overflow: 'hidden',
    backgroundColor: YogaTheme.cardBackground,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  imageWrap: {
    width: '100%',
    height: IMAGE_HEIGHT,
    overflow: 'hidden',
    backgroundColor: YogaTheme.surfaceMuted,
    ...(Platform.OS === 'web' ? ({ flexShrink: 0, display: 'flex' } as const) : null),
  },
  image: {
    width: '100%',
    height: IMAGE_HEIGHT,
    ...(Platform.OS === 'web' ? ({ objectFit: 'cover' as const } as const) : null),
  },
  body: {
    width: '100%',
    padding: 14,
    backgroundColor: YogaTheme.cardBackground,
    flexShrink: 0,
  },
  tag: {
    ...YogaTheme.typography.tag,
    color: YogaTheme.textMuted,
    marginBottom: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: YogaTheme.textPrimary,
    lineHeight: 20,
    marginBottom: 4,
  },
  benefit: {
    ...YogaTheme.typography.caption,
    color: YogaTheme.textSecondary,
  },
})
