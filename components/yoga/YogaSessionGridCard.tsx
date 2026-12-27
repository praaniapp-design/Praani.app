import React from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { getYogaCourseCover } from '../../data/yoga-data'
import { getPoseIllustration } from '../../data/yoga-pose-illustrations'
import type { YogaCourse } from '../../data/yoga-types'
import YogaTheme from '../../constants/YogaTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'

type Props = {
  course: YogaCourse
  onPress: () => void
  locked?: boolean
}

/**
 * Explore 2-column card: photo on top, text in white strip below.
 * Separate component avoids web TouchableOpacity / variant layout bugs.
 */
export const YogaSessionGridCard: React.FC<Props> = ({ course, onPress, locked }) => {
  const imageSource =
    getYogaCourseCover(course.id) ?? getPoseIllustration(course.thumbnail_pose_slug)

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={`${course.name}, ${course.duration_minutes} minutes${
        locked ? ', membership required' : ''
      }`}
      style={styles.pressable}
    >
      <View style={[styles.card, YogaTheme.shadows.card]}>
        <View style={styles.imageWrap}>
          <Image source={imageSource} style={styles.image} resizeMode="cover" />
          <View style={styles.tagBadge}>
            <Text style={styles.tagBadgeText}>
              {course.level} · {course.duration_minutes} min
            </Text>
          </View>
          {locked ? (
            <View style={styles.lockBadge}>
              <Icon name="lock-closed" size={14} color="#10271E" />
            </View>
          ) : null}
        </View>
        <View style={styles.body}>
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
    justifyContent: 'flex-end',
    ...(Platform.OS === 'web' ? ({ flexShrink: 0, display: 'flex' } as const) : null),
  },
  image: {
    width: '100%',
    height: IMAGE_HEIGHT,
    ...(Platform.OS === 'web' ? ({ objectFit: 'cover' as const } as const) : null),
  },
  tagBadge: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tagBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: '#10271E',
  },
  lockBadge: {
    position: 'absolute',
    right: 10,
    top: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    width: '100%',
    padding: 14,
    backgroundColor: YogaTheme.cardBackground,
    flexShrink: 0,
  },
  title: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 16,
    color: YogaTheme.textPrimary,
    lineHeight: 20,
    marginBottom: 4,
  },
  benefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    lineHeight: 16,
  },
})
