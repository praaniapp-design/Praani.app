import React from 'react'
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { getYogaCourseCover } from '../../data/yoga-data'
import { getPoseIllustration } from '../../data/yoga-pose-illustrations'
import { courseUseWhen } from '../../data/yoga-data'
import type { YogaCourse } from '../../data/yoga-types'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  course: YogaCourse
  onPress: () => void
  variant?: 'carousel' | 'grid'
}

export const YogaSessionCard: React.FC<Props> = ({ course, onPress, variant = 'carousel' }) => {
  const imageSource =
    getYogaCourseCover(course.id) ?? getPoseIllustration(course.thumbnail_pose_slug)

  return (
    <TouchableOpacity
      style={[styles.card, variant === 'grid' && styles.cardGrid]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <ImageBackground source={imageSource} style={styles.image} resizeMode="cover">
        <LinearGradient
          colors={['transparent', 'rgba(13, 148, 136, 0.35)', 'rgba(21, 34, 56, 0.92)']}
          locations={[0, 0.3, 1]}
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
          <Text style={styles.useWhen} numberOfLines={2}>
            {courseUseWhen(course)}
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
  cardGrid: {
    width: '100%',
    marginRight: 0,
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
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  benefit: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  useWhen: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 11,
    lineHeight: 15,
  },
})
