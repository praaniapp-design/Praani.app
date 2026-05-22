import React from 'react'
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { getYogaCourseById, POSE_MAP } from '../data/yoga-data'
import { resolveCourseSchedule } from '../data/yoga-courses'
import { PoseIllustration } from '../components/yoga/PoseIllustration'
import YogaTheme from '../constants/YogaTheme'
import type { MainStackParamList } from '../types'
import { useContentAccess } from '../hooks/useContentAccess'

type Props = {
  route: RouteProp<MainStackParamList, 'YogaCourseDetail'>
  navigation: StackNavigationProp<MainStackParamList, 'YogaCourseDetail'>
}

export const YogaCourseDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { tryYogaCourse } = useContentAccess()
  const { courseId } = route.params
  const course = getYogaCourseById(courseId)

  if (!course) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.title}>Session not found</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    )
  }

  const sequence = resolveCourseSchedule(course)

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.hero, { borderLeftColor: course.color_accent }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{course.name}</Text>
          <Text style={styles.subtitle}>{course.benefit_headline || course.subtitle}</Text>
          <Text style={styles.meta}>
            {course.duration_minutes} min · {sequence.length} poses · {course.level}
          </Text>
          {course.workplace_tag ? (
            <Text style={styles.workplaceTag}>{course.workplace_tag}</Text>
          ) : null}
          {course.use_graph_transitions && (
            <Text style={styles.graphNote}>Includes graph-planned transition steps</Text>
          )}
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Sequence preview</Text>
          {sequence.map((item, idx) => {
            const pose = POSE_MAP[item.pose_slug]
            if (!pose) return null
            return (
              <TouchableOpacity
                key={`${item.pose_slug}-${idx}`}
                style={styles.poseRow}
                onPress={() => navigation.navigate('PoseDetail', { poseSlug: pose.slug })}
              >
                <PoseIllustration poseSlug={pose.slug} style={styles.poseImg} />
                <View style={styles.poseInfo}>
                  <Text style={styles.poseName}>{pose.english_name}</Text>
                  <Text style={styles.poseTime}>
                    {item.duration_seconds}s{pose.is_transition ? ' · transition' : ''}
                  </Text>
                  {item.transition_note ? (
                    <Text style={styles.poseNote}>{item.transition_note}</Text>
                  ) : null}
                </View>
              </TouchableOpacity>
            )
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.startBtn, { backgroundColor: course.color_accent }]}
          onPress={() => {
            if (!tryYogaCourse(course.id)) return
            navigation.navigate('GuidedSession', { courseId: course.id })
          }}
        >
          <Text style={styles.startText}>Start session</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  scroll: { paddingBottom: 100 },
  hero: {
    margin: YogaTheme.spacing.lg,
    padding: YogaTheme.spacing.lg,
    paddingTop: 40,
    borderRadius: YogaTheme.radius.lg,
    backgroundColor: YogaTheme.surface,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  backBtn: { position: 'absolute', top: 12, right: 12, padding: 8 },
  backText: { fontSize: 20, color: YogaTheme.textMuted },
  title: { fontSize: 26, fontWeight: '700', color: YogaTheme.text, marginBottom: 8 },
  subtitle: { fontSize: 16, color: YogaTheme.textSecondary, marginBottom: 8, lineHeight: 22 },
  meta: { fontSize: 14, color: YogaTheme.textMuted },
  workplaceTag: { fontSize: 13, color: YogaTheme.accent, marginTop: 6, fontWeight: '600' },
  graphNote: { fontSize: 12, color: YogaTheme.accent, marginTop: 8, fontWeight: '600' },
  content: { paddingHorizontal: YogaTheme.spacing.lg },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 16,
  },
  poseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: YogaTheme.surface,
    padding: 12,
    borderRadius: YogaTheme.radius.md,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  poseImg: { width: 56, height: 56, marginRight: 14 },
  poseInfo: { flex: 1 },
  poseName: { fontSize: 16, fontWeight: '600', color: YogaTheme.text, marginBottom: 2 },
  poseTime: { fontSize: 13, color: YogaTheme.textSecondary },
  poseNote: { fontSize: 12, color: YogaTheme.textMuted, marginTop: 4, fontStyle: 'italic' },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: YogaTheme.spacing.lg,
    backgroundColor: YogaTheme.canvas,
    borderTopWidth: 1,
    borderTopColor: YogaTheme.borderLight,
  },
  startBtn: { padding: 18, borderRadius: YogaTheme.radius.pill, alignItems: 'center' },
  startText: { color: '#fff', fontSize: 17, fontWeight: '700' },
})
