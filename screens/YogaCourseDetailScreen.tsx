import React, { useState } from 'react'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { webMaxWidth } from '../constants/responsive'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { getYogaCourseById, POSE_MAP } from '../data/yoga-data'
import { getYogaCourseCover } from '../data/yoga-data'
import { getPoseIllustration } from '../data/yoga-pose-illustrations'
import { resolveCourseSchedule } from '../data/yoga-courses'
import { PoseIllustration } from '../components/yoga/PoseIllustration'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import YogaTheme from '../constants/YogaTheme'
import type { MainStackParamList } from '../types'
import { useContentAccess } from '../hooks/useContentAccess'
import { Icon } from '../components/ui/Icon'

type Props = {
  route: RouteProp<MainStackParamList, 'YogaCourseDetail'>
  navigation: StackNavigationProp<MainStackParamList, 'YogaCourseDetail'>
}

export const YogaCourseDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { tryYogaCourse } = useContentAccess()
  const { courseId } = route.params
  const course = getYogaCourseById(courseId)
  const [sequenceExpanded, setSequenceExpanded] = useState(false)

  if (!course) {
    return (
      <SafeAreaView style={styles.safe}>
        <HeaderBackButton onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Session not found</Text>
      </SafeAreaView>
    )
  }

  const sequence = resolveCourseSchedule(course)
  const cover = getYogaCourseCover(course.id) ?? getPoseIllustration(course.thumbnail_pose_slug)

  const KIND_LABEL: Record<string, string> = {
    express: 'Express pace',
    standard: 'Steady pace',
    deep: 'Deep practice',
  }
  const prettify = (raw: string) =>
    raw.replace(/[-_]/g, ' ').replace(/^\w/, (ch) => ch.toUpperCase())
  const pills = [
    course.focus ? prettify(course.focus) : null,
    KIND_LABEL[course.session_kind] ?? null,
    course.workplace_tag ? prettify(course.workplace_tag) : null,
  ].filter(Boolean) as string[]

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.heroWrap}>
        <Image source={cover} style={styles.heroImage} resizeMode="cover" />
        <LinearGradient
          colors={['transparent', 'rgba(28, 25, 23, 0.65)']}
          style={styles.heroGradient}
        >
          <View style={styles.heroBadges}>
            <Text style={styles.heroBadgeText}>
              {course.duration_minutes} min · {sequence.length} poses · {course.level}
            </Text>
          </View>
        </LinearGradient>
        <View style={styles.heroBack}>
          <HeaderBackButton onPress={() => navigation.goBack()} color="#FFFFFF" />
        </View>
      </View>

      <ScrollView
        style={SCREEN_SCROLL_STYLE}
        contentContainerStyle={[styles.scroll, webMaxWidth()]}
      >
        <Text style={styles.title}>{course.name}</Text>
        <Text style={styles.subtitle}>{course.benefit_headline || course.subtitle}</Text>

        {pills.length > 0 ? (
          <View style={styles.pillRow}>
            {pills.slice(0, 3).map((p) => (
              <View key={p} style={styles.pill}>
                <Text style={styles.pillText}>{p}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <TouchableOpacity
          style={styles.sequenceToggle}
          onPress={() => setSequenceExpanded((v) => !v)}
          activeOpacity={0.8}
        >
          <Text style={styles.sequenceToggleText}>
            {sequenceExpanded ? 'Hide' : 'Preview'} all {sequence.length} poses
          </Text>
          <Icon
            name={sequenceExpanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={YogaTheme.accent}
          />
        </TouchableOpacity>

        {sequenceExpanded
          ? sequence.map((item, idx) => {
              const pose = POSE_MAP[item.pose_slug]
              if (!pose) {
                return null
              }
              return (
                <TouchableOpacity
                  key={`${item.pose_slug}-${idx}`}
                  style={styles.poseRow}
                  onPress={() => navigation.navigate('PoseDetail', { poseSlug: pose.slug })}
                >
                  <PoseIllustration poseSlug={pose.slug} style={styles.poseImg} />
                  <View style={styles.poseInfo}>
                    <Text style={styles.poseName}>{pose.english_name}</Text>
                    <Text style={styles.poseTime}>{item.duration_seconds}s hold</Text>
                  </View>
                </TouchableOpacity>
              )
            })
          : null}
      </ScrollView>

      <SafeAreaView style={styles.footerSafe} edges={['bottom']}>
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.startBtn}
            onPress={() => {
              if (!tryYogaCourse(course.id)) {
                return
              }
              navigation.navigate('GuidedSession', { courseId: course.id })
            }}
            activeOpacity={0.88}
          >
            <Text style={styles.startText}>Start session</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.appBackground },
  heroWrap: { height: 280, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 100,
    justifyContent: 'flex-end',
    padding: YogaTheme.spacing.lg,
  },
  heroBadges: {},
  heroBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  heroBack: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  scroll: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingTop: 20,
    paddingBottom: 120,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: YogaTheme.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: YogaTheme.textSecondary,
    lineHeight: 24,
    marginBottom: 16,
  },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  pill: {
    backgroundColor: YogaTheme.accentLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: YogaTheme.radius.pill,
  },
  pillText: { fontSize: 12, fontWeight: '600', color: YogaTheme.accent },
  sequenceToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: YogaTheme.separator,
    marginBottom: 8,
  },
  sequenceToggleText: {
    fontSize: 15,
    fontWeight: '600',
    color: YogaTheme.accent,
  },
  poseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: YogaTheme.cardBackground,
    padding: 12,
    borderRadius: YogaTheme.radius.md,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  poseImg: { width: 56, height: 56, marginRight: 14 },
  poseInfo: { flex: 1 },
  poseName: { fontSize: 16, fontWeight: '600', color: YogaTheme.textPrimary },
  poseTime: { fontSize: 13, color: YogaTheme.textSecondary, marginTop: 2 },
  footerSafe: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: YogaTheme.appBackground,
    borderTopWidth: 1,
    borderTopColor: YogaTheme.separator,
  },
  footer: { padding: YogaTheme.spacing.lg },
  startBtn: {
    backgroundColor: YogaTheme.accent,
    paddingVertical: 16,
    borderRadius: YogaTheme.radius.pill,
    alignItems: 'center',
  },
  startText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
})
