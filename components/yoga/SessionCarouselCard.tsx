import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { YogaCourse, POSE_MAP, COLLECTION_BY_ID } from '../../data/yoga-data'
import { PoseIllustration } from './PoseIllustration'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  course: YogaCourse
  onPress: () => void
}

const CARD_WIDTH = 268

export const SessionCarouselCard: React.FC<Props> = ({ course, onPress }) => {
  const thumbnailPose = POSE_MAP[course.thumbnail_pose_slug]

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <View style={[styles.accentBar, { backgroundColor: course.color_accent }]} />
      {thumbnailPose ? (
        <View style={styles.thumbWrap}>
          <PoseIllustration
            poseSlug={thumbnailPose.slug}
            englishName={thumbnailPose.english_name}
            style={styles.thumb}
          />
        </View>
      ) : null}
      <View style={styles.body}>
        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{course.level}</Text>
          </View>
          <View style={[styles.badge, styles.badgeMuted]}>
            <Text style={[styles.badgeText, styles.badgeTextMuted]}>{course.focus}</Text>
          </View>
        </View>
        <Text style={styles.name} numberOfLines={2}>
          {course.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {course.duration_minutes} min ·{' '}
          {COLLECTION_BY_ID[course.collection_id]?.title ?? course.focus}
        </Text>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    marginRight: 12,
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.lg,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    overflow: 'hidden',
    flexDirection: 'row',
    minHeight: 120,
  },
  accentBar: {
    width: 4,
  },
  thumbWrap: {
    width: 88,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: YogaTheme.surfaceMuted,
  },
  thumb: {
    width: 72,
    height: 72,
  },
  body: {
    flex: 1,
    padding: 14,
    justifyContent: 'center',
  },
  badgeRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  badge: {
    backgroundColor: YogaTheme.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: YogaTheme.radius.pill,
  },
  badgeMuted: { backgroundColor: YogaTheme.surfaceMuted },
  badgeText: { fontSize: 10, color: YogaTheme.accent, fontWeight: '700' },
  badgeTextMuted: { color: YogaTheme.textSecondary },
  name: { fontSize: 16, fontWeight: '700', color: YogaTheme.text, marginBottom: 6, lineHeight: 20 },
  meta: { fontSize: 12, color: YogaTheme.textMuted, fontWeight: '500' },
})
