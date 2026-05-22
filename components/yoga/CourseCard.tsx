import React from 'react'
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native'
import { YogaCourse, POSE_MAP, COLLECTION_BY_ID } from '../../data/yoga-data'
import { PoseIllustration } from './PoseIllustration'
import YogaTheme from '../../constants/YogaTheme'

interface Props {
  course: YogaCourse
  onPress: () => void
}

export const CourseCard: React.FC<Props> = ({ course, onPress }) => {
  const thumbnailPose = POSE_MAP[course.thumbnail_pose_slug]

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.92} style={styles.wrap}>
      <View style={[styles.card, { borderLeftColor: course.color_accent }]}>
        <View style={styles.textBlock}>
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{course.level}</Text>
            </View>
            <View style={[styles.badge, styles.badgeMuted]}>
              <Text style={[styles.badgeText, styles.badgeTextMuted]}>{course.focus}</Text>
            </View>
          </View>
          <Text style={styles.name}>{course.name}</Text>
          <Text style={styles.subtitle}>{course.benefit_headline || course.subtitle}</Text>
          <Text style={styles.meta}>
            {course.duration_minutes} min ·{' '}
            {COLLECTION_BY_ID[course.collection_id]?.title ?? course.focus}
          </Text>
          {course.workplace_tag ? (
            <Text style={styles.workplaceTag}>{course.workplace_tag}</Text>
          ) : null}
        </View>
        {thumbnailPose && (
          <View style={styles.imageWrap}>
            <PoseIllustration
              poseSlug={thumbnailPose.slug}
              englishName={thumbnailPose.english_name}
              style={styles.image}
            />
          </View>
        )}
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  wrap: { marginBottom: YogaTheme.spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.lg,
    padding: YogaTheme.spacing.lg,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    shadowColor: YogaTheme.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  textBlock: { flex: 1, paddingRight: 12 },
  badgeRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  badge: {
    backgroundColor: YogaTheme.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: YogaTheme.radius.pill,
  },
  badgeMuted: { backgroundColor: YogaTheme.surfaceMuted },
  badgeText: { fontSize: 10, color: YogaTheme.accent, fontWeight: '700', letterSpacing: 0.4 },
  badgeTextMuted: { color: YogaTheme.textSecondary },
  name: { fontSize: 18, fontWeight: '700', color: YogaTheme.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: YogaTheme.textSecondary, marginBottom: 8, lineHeight: 20 },
  meta: { fontSize: 12, color: YogaTheme.textMuted, fontWeight: '500' },
  workplaceTag: {
    fontSize: 11,
    color: YogaTheme.accent,
    fontWeight: '600',
    marginTop: 6,
  },
  imageWrap: {
    width: 88,
    height: 88,
    borderRadius: YogaTheme.radius.md,
    backgroundColor: YogaTheme.surfaceMuted,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: 80, height: 80 },
})
